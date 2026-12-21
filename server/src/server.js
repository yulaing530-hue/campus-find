import app from './app.js';
import { DB_FILE_PATH, initDatabase } from './db/database.js';

initDatabase();

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`CampusFind server running at http://localhost:${port}`);
  console.log(`SQLite database: ${DB_FILE_PATH}`);
});
