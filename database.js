import sqlite3 from 'sqlite3';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, 'database.sqlite');

// Initialize the database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    // Create urls table if it doesn't exist
    db.run(`
      CREATE TABLE IF NOT EXISTS urls (
        id TEXT PRIMARY KEY,
        original_url TEXT NOT NULL,
        clicks INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
});

// Helper functions for Promises
export const getUrl = (id) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM urls WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const saveUrl = (id, originalUrl) => {
  return new Promise((resolve, reject) => {
    db.run('INSERT INTO urls (id, original_url) VALUES (?, ?)', [id, originalUrl], function (err) {
        if (err) reject(err);
        else resolve({ id, original_url: originalUrl });
    });
  });
};

export const incrementClicks = (id) => {
  return new Promise((resolve, reject) => {
    db.run('UPDATE urls SET clicks = clicks + 1 WHERE id = ?', [id], function (err) {
      if (err) reject(err);
      else resolve();
    });
  });
};

export default db;
