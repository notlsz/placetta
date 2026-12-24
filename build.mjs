// What Cloudflare runs: the finished pages in site/ become dist/. Nothing to install, nothing to compile.
import { cpSync, rmSync } from 'node:fs'; rmSync('dist', { recursive: true, force: true }); cpSync('site', 'dist', { recursive: true }); console.log('dist is ready');
