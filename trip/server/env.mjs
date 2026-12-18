/**
 * env.mjs — minimal .env loader (no dependencies).
 *
 * Credentials live here and are read only by the server. They are never sent
 * to the browser; the client talks to /api/* and the server talks to suppliers.
 */
import fs from 'node:fs';
import path from 'node:path';

export function loadEnv(dir) {
  const file = path.join(dir, '.env');
  const env = { ...process.env };
  if (!fs.existsSync(file)) return env;

  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    // strip matching surrounding quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key) env[key] = val;
  }
  return env;
}

/** True when every named variable is present and non-empty. */
export const hasAll = (env, ...keys) => keys.every((k) => !!(env[k] && String(env[k]).trim()));
