/* End a run once everything it printed has left the process.
 *
 * On Linux a pipe takes Node's output in the background: `process.exit()` right after the verdict drops whatever the
 * pipe had not yet taken. The nightly walk reads each suite through `| tail -60`, and GitHub's own step log is a pipe:
 * on 2026-12-11 test:lessons printed 107,445 bytes, 65,536 arrived, and the verdict (and the BROKEN list, had there
 * been one) was not among them. The exit code was right; the reason was gone. docs/LESSONS.md, 2026-12-11.
 *
 * So a suite ends with exitWhenWritten(code): the code is set at once (a crash on the way out still fails the run),
 * and the process leaves when both streams have handed over their last byte. */
export function exitWhenWritten(code = 0) {
  process.exitCode = code;
  let left = 2;
  const done = () => { if (--left === 0) process.exit(code); };
  process.stdout.write("", done);
  process.stderr.write("", done);
}
