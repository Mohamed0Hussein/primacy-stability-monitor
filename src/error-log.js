import { app } from 'electron';
import fs from 'fs';
import path from 'path';

const MAX_BYTES = 2 * 1024 * 1024;
const KEEP_BYTES = 1024 * 1024;

export function logError(source, err) {
  try {
    const dir = app.getPath('logs');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, 'error.log');
    if (fs.existsSync(file) && fs.statSync(file).size > MAX_BYTES) {
      const buf = fs.readFileSync(file);
      fs.writeFileSync(file, buf.subarray(buf.length - KEEP_BYTES));
    }
    const message = err?.message ?? String(err);
    const stack = err?.stack ?? '';
    fs.appendFileSync(file, `${new Date().toISOString()} [${source}] ${message}\n${stack}\n`);
  } catch {
    // never let logging crash the app
  }
}
