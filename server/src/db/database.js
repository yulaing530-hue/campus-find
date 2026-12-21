import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '../..');

const configuredPath = process.env.DB_PATH || './data/campusfind.db';
export const DB_FILE_PATH = path.isAbsolute(configuredPath)
  ? configuredPath
  : path.resolve(serverRoot, configuredPath);

let dbInstance = null;

const SEED_ITEMS = [
  {
    itemName: 'AirPods Pro 第二代充電盒',
    type: '拾獲招領',
    location: '圖書館 B1 自習區',
    dateFound: '2026-12-18',
    contact: '失物已交至圖書館一樓櫃台',
    status: '協尋中',
    createdAt: '2026-12-18T10:30:00.000Z',
  },
  {
    itemName: '黑色摺疊雨傘',
    type: '遺失協尋',
    location: '工程三館 1F 走廊',
    dateFound: '2026-12-19',
    contact: 'line: umbrella_lost01',
    status: '協尋中',
    createdAt: '2026-12-19T01:15:00.000Z',
  },
];

function createSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_name TEXT NOT NULL,
      type TEXT NOT NULL,
      location TEXT NOT NULL,
      date_found TEXT NOT NULL,
      contact TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT '協尋中',
      created_at TEXT NOT NULL
    )
  `);
}

function insertSeedItems(db) {
  const stmt = db.prepare(`
    INSERT INTO items (item_name, type, location, date_found, contact, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const item of SEED_ITEMS) {
    stmt.run(
      item.itemName,
      item.type,
      item.location,
      item.dateFound,
      item.contact,
      item.status,
      item.createdAt
    );
  }
}

export function getDatabase() {
  if (!dbInstance) {
    fs.mkdirSync(path.dirname(DB_FILE_PATH), { recursive: true });
    dbInstance = new DatabaseSync(DB_FILE_PATH);
  }
  return dbInstance;
}

export function initDatabase() {
  const db = getDatabase();
  createSchema(db);

  const row = db.prepare('SELECT COUNT(*) AS count FROM items').get();
  if (row.count === 0) {
    insertSeedItems(db);
  }

  return db;
}

export function resetDatabase() {
  const db = getDatabase();
  createSchema(db);
  db.exec('DELETE FROM items');
  db.exec("DELETE FROM sqlite_sequence WHERE name = 'items'");
  insertSeedItems(db);
  return db;
}

export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
