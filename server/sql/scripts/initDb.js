import sqlite3 from 'sqlite3';
import { readFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');

// Ensure the database directory exists
const dbPath = path.join(projectRoot, 'stuffhappens.sqlite');
const dbDir = path.dirname(dbPath);
mkdirSync(dbDir, { recursive: true });

// Initialize DB
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    }
});

const schemaFiles = [
  'sql/schema/cards.sql',
  'sql/schema/users.sql',
  'sql/schema/games.sql',
  'sql/schema/game_cards.sql'
];

db.serialize(() => {
  for (const file of schemaFiles) {
    const filePath = path.join(projectRoot, file);
    const schema = readFileSync(filePath, 'utf-8');
    console.log(`Running schema: ${file}`);
    db.exec(schema, (err) => {
      if (err) {
        console.error(`Error executing ${file}:`, err.message);
        process.exit(1);
      }
    });
  }
});

db.close((err) => {
  if (err) {
    console.error('Error closing database:', err.message);
  } else {
    console.log('Database setup complete.');
  }
});
