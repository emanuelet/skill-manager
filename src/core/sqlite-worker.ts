import { Worker } from 'node:worker_threads';

// Inline source so the worker needs no extra build entry.
const SOURCE = `
const { parentPort, workerData } = require('node:worker_threads');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(workerData.file, { readOnly: true });
try {
  db.exec('PRAGMA busy_timeout = 1000');
  parentPort.postMessage(db.prepare(workerData.sql).all(...workerData.params));
} finally {
  db.close();
}
`;

/** Run one read-only query off the main thread: a cold scan of a large database takes many seconds. */
export function queryOffThread(file: string, sql: string, params: number[] = []): Promise<Record<string, unknown>[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(SOURCE, { eval: true, workerData: { file, sql, params } });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', (code) => reject(new Error(`SQLite worker exited with code ${code}`)));
  });
}
