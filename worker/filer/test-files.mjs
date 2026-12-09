#!/usr/bin/env node
// The filer's test runner: each test file in its own Node process, and each file's tests inside that one process.
//
// Why not plain `node --test` with every file (docs/LESSONS.md, 2026-12-09, two entries): node --test gives each file
// a process of its own, and with --test-force-exit (there so a run ends even when a test leaves a browser open) the
// runner ended before it had read each file's whole report: one file listed 29 to 81 of its 81 tests, and a failing
// test could fail the job without its name. Running every file in one process kept the reports whole but let one
// file's browsers and globals reach the next: the popup test in sandbox.test.ts failed in CI where it never had.
//
// So here, per file: `node --test --experimental-test-isolation=none --test-force-exit --test-timeout=<ms>`. The file
// has a process to itself; its tests run in that process, so its report is whole before the forced exit; a test that
// hangs fails by its own name after the timeout; the process ends once its tests are done even if something is left
// open; and its process group (a browser it started included) is stopped when it ends. A file still running after
// FILER_TEST_FILE_LIMIT_MS (20 minutes by default) is stopped and named, with the last test it started.
//
//   node test-files.mjs --test-timeout=180000 [--test-name-pattern=...] test/a.test.ts test/b.test.ts ...
//   FILER_TEST_JOBS=2 (files at a time; default: the machine's cores less one)
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";

const args = process.argv.slice(2);
const files = [...new Set(args.filter((a) => !a.startsWith("--")))];
const flags = args.filter((a) => a.startsWith("--"));
if (!flags.some((f) => f.startsWith("--test-timeout="))) flags.push("--test-timeout=180000");
const JOBS = Math.max(1, Number(process.env.FILER_TEST_JOBS) || Math.max(1, availableParallelism() - 1));
const FILE_LIMIT = Number(process.env.FILER_TEST_FILE_LIMIT_MS) || 20 * 60_000;
if (!files.length) { console.error("test-files.mjs: no test files given"); process.exit(2); }

const limitText = FILE_LIMIT >= 120_000 ? `${Math.round(FILE_LIMIT / 60_000)} minutes` : `${Math.round(FILE_LIMIT / 1000)} seconds`;
const stopGroup = (pid) => { try { process.kill(-pid, "SIGKILL"); } catch { /* the group already ended */ } };

function runFile(file) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const child = spawn(process.execPath, ["--experimental-strip-types", "--test", "--experimental-test-isolation=none", "--test-force-exit", "--test-reporter=tap", ...flags, file],
      { stdio: ["ignore", "pipe", "pipe"], detached: true, env: process.env });
    let out = "", stopped = false;
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { out += d; });
    const limit = setTimeout(() => { stopped = true; stopGroup(child.pid); }, FILE_LIMIT);
    child.on("close", (code, signal) => {
      clearTimeout(limit);
      stopGroup(child.pid);   // whatever the file started and left running goes with it
      const n = (k) => Number(new RegExp(`^# ${k} (\\d+)$`, "m").exec(out)?.[1] ?? 0);
      resolve({ file, out, code, signal, stopped, seconds: Math.round((Date.now() - t0) / 1000),
        tests: n("tests"), pass: n("pass"), fail: n("fail"), cancelled: n("cancelled"),
        notOk: [...out.matchAll(/^not ok \d+ - (.+)$/gm)].map((m) => m[1]),
        last: [...out.matchAll(/^# Subtest: (.+)$/gm)].map((m) => m[1]).at(-1) });
    });
  });
}

const queue = [...files], results = [];
await Promise.all(Array.from({ length: Math.min(JOBS, files.length) }, async () => {
  for (let file = queue.shift(); file; file = queue.shift()) {
    const r = await runFile(file);
    results.push(r);
    // each file's report whole, as it finishes, so two files' lines never interleave
    process.stdout.write(`\n# ---- ${r.file} (${r.seconds}s)\n${r.out.endsWith("\n") ? r.out : r.out + "\n"}`);
    if (r.stopped) process.stdout.write(`not ok - ${r.file}: still running after ${limitText}, stopped (the last test it started: ${r.last ?? "none"})\n`);
  }
}));

const total = (k) => results.reduce((s, r) => s + r[k], 0);
const failed = results.filter((r) => r.code !== 0 || r.stopped || r.fail > 0 || r.cancelled > 0 || r.notOk.length > 0 || r.tests === 0);
console.log(`\n# ---- all files\n# files ${results.length}\n# tests ${total("tests")}\n# pass ${total("pass")}\n# fail ${failed.reduce((s, r) => s + Math.max(r.notOk.length, r.fail + r.cancelled, r.code === 0 && !r.stopped ? 0 : 1), 0)}`);
for (const r of failed) console.log(`# failed in ${r.file}: ${r.notOk.length ? r.notOk.join("; ") : r.stopped ? `stopped after ${limitText} (last test started: ${r.last ?? "none"})` : r.tests === 0 ? `no test ran (exit ${r.code ?? r.signal})` : `exit ${r.code ?? r.signal}`}`);
process.exit(failed.length ? 1 : 0);
