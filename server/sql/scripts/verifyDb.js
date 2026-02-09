import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');

const db = new sqlite3.Database(path.join(projectRoot, 'stuffhappens.sqlite'), (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    }
});

db.serialize(() => {
    // Check cards count
    db.get("SELECT COUNT(*) as count FROM cards", (err, row) => {
        if (err) {
            console.error('Error counting cards:', err);
        } else {
            console.log(`Cards: ${row.count}`);
        }
    });

    // Check users count
    db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
        if (err) {
            console.error('Error counting users:', err);
        } else {
            console.log(`Users: ${row.count}`);
        }
    });

    // Check games count
    db.get("SELECT COUNT(*) as count FROM games", (err, row) => {
        if (err) {
            console.error('Error counting games:', err);
        } else {
            console.log(`Games: ${row.count}`);
        }
    });

    // Check game_cards count
    db.get("SELECT COUNT(*) as count FROM game_cards", (err, row) => {
        if (err) {
            console.error('Error counting game_cards:', err);
        } else {
            console.log(`Game cards: ${row.count}`);
        }
    });

    // Show sample users
    db.all("SELECT id, username FROM users", (err, rows) => {
        if (err) {
            console.error('Error fetching users:', err);
        } else {
            console.log('\nUsers in database:');
            rows.forEach(row => {
                console.log(`- ID: ${row.id}, Username: ${row.username}`);
            });
        }

        db.close();
    });
});
