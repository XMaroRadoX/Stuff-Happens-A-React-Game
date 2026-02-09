import db from '../db/index.js';

export function getUserByUsername(username) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

export function createUser(username, passwordHash, salt) {
    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO users (username, passwordHash, salt) VALUES (?, ?, ?)',
            [username, passwordHash, salt],
            function (err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

export function getUserById(id) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}