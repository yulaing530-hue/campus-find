import { DB_FILE_PATH, closeDatabase, resetDatabase } from './database.js';

resetDatabase();
closeDatabase();
console.log(`已重置 SQLite 資料庫並寫入 2 筆範例資料：${DB_FILE_PATH}`);
