import { getDatabase } from '../db/database.js';

export const ALLOWED_TYPES = ['拾獲招領', '遺失協尋'];
export const ALLOWED_STATUSES = ['協尋中', '已領回'];

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    itemName: row.item_name,
    type: row.type,
    location: row.location,
    dateFound: row.date_found,
    contact: row.contact,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function findAllItems({ type = '', q = '' } = {}) {
  const db = getDatabase();
  const conditions = [];
  const params = [];

  if (type && ALLOWED_TYPES.includes(type)) {
    conditions.push('type = ?');
    params.push(type);
  }

  if (q) {
    const keyword = `%${q}%`;
    conditions.push('(item_name LIKE ? OR location LIKE ?)');
    params.push(keyword, keyword);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const rows = db
    .prepare(`SELECT * FROM items ${whereClause} ORDER BY id DESC`)
    .all(...params);

  return rows.map(mapRow);
}

export function findItemById(id) {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  return mapRow(row);
}

export function createItem({ itemName, type, location, dateFound, contact }) {
  const db = getDatabase();
  const createdAt = new Date().toISOString();

  const result = db
    .prepare(`
      INSERT INTO items (item_name, type, location, date_found, contact, status, created_at)
      VALUES (?, ?, ?, ?, ?, '協尋中', ?)
    `)
    .run(itemName, type, location, dateFound, contact, createdAt);

  return findItemById(Number(result.lastInsertRowid));
}

export function markItemResolved(id) {
  const db = getDatabase();
  const result = db
    .prepare("UPDATE items SET status = '已領回' WHERE id = ?")
    .run(id);

  if (result.changes === 0) {
    return null;
  }

  return findItemById(id);
}

export function deleteItemById(id) {
  const db = getDatabase();
  const result = db.prepare('DELETE FROM items WHERE id = ?').run(id);
  return result.changes > 0;
}
