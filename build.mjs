// Builds belluh.com from its own repository, at the commit named in COMMIT. Nothing from this repository or from the
// hosting project's settings goes in: the build gets a clean environment, so Belluh keeps its own database and keys.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, renameSync, existsSync } from 'node:fs';
const commit = readFileSync('COMMIT', 'utf8').trim();
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('COMMIT must be a full commit id');
const env = Object.fromEntries(['PATH', 'HOME', 'USER', 'LANG', 'TMPDIR', 'NODE_EXTRA_CA_CERTS', 'HTTPS_PROXY', 'HTTP_PROXY', 'NO_PROXY'].filter(k => process.env[k]).map(k => [k, process.env[k]]));
env.CI = '1';
// Where a shared link's picture is, until belluh.com answers again (docs/hosting.md in Belluh's repository)
env.SITE_URL = 'https://belluh-next.placetta.pages.dev';
const run = (cmd, args, cwd) => execFileSync(cmd, args, { stdio: 'inherit', env, cwd });
for (const d of ['source', 'dist']) rmSync(d, { recursive: true, force: true });
run('git', ['init', '-q', 'source']);
run('git', ['remote', 'add', 'origin', 'https://github.com/notlsz/New-Belluh.git'], 'source');
run('git', ['fetch', '-q', '--depth', '1', 'origin', commit], 'source');
run('git', ['checkout', '-q', 'FETCH_HEAD'], 'source');
run('npm', ['ci', '--no-audit', '--no-fund'], 'source');
run('npm', ['run', 'build:cloudflare'], 'source');
if (!existsSync('source/dist/index.html')) throw new Error('no index.html was built');
renameSync('source/dist', 'dist');
