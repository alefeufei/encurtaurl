import 'dotenv/config';
import { sql } from '@vercel/postgres';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Detect if we should use Vercel Postgres or local SQLite
const usePostgres = Boolean(process.env.POSTGRES_URL || process.env.VERCEL);

let dbPromise = null;

if (!usePostgres) {
  dbPromise = open({
    filename: join(__dirname, 'database.sqlite'),
    driver: sqlite3.Database
  }).then(async (db) => {
    await db.exec(`
      CREATE TABLE IF NOT EXISTS urls (
        id TEXT PRIMARY KEY,
        original_url TEXT NOT NULL,
        clicks INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    return db;
  });
}

// Get URL by ID
export const getUrl = async (id) => {
  if (usePostgres) {
    try {
      const { rows } = await sql`SELECT * FROM urls WHERE id = ${id}`;
      return rows[0];
    } catch (error) {
      console.error('Postgres Get Error:', error);
      throw error;
    }
  } else {
    const db = await dbPromise;
    const row = await db.get('SELECT * FROM urls WHERE id = ?', [id]);
    return row;
  }
};

// Save new URL
export const saveUrl = async (id, originalUrl) => {
  if (usePostgres) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS urls (
          id TEXT PRIMARY KEY,
          original_url TEXT NOT NULL,
          clicks INTEGER DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      const { rows } = await sql`
        INSERT INTO urls (id, original_url)
        VALUES (${id}, ${originalUrl})
        RETURNING *
      `;
      return rows[0];
    } catch (error) {
      console.error('Postgres Save Error:', error);
      throw error;
    }
  } else {
    const db = await dbPromise;
    await db.run(
      'INSERT INTO urls (id, original_url) VALUES (?, ?)',
      [id, originalUrl]
    );
    const row = await db.get('SELECT * FROM urls WHERE id = ?', [id]);
    return row;
  }
};

// Increment click count
export const incrementClicks = async (id) => {
  if (usePostgres) {
    try {
      await sql`UPDATE urls SET clicks = clicks + 1 WHERE id = ${id}`;
    } catch (error) {
      console.error('Postgres Increment Error:', error);
      throw error;
    }
  } else {
    const db = await dbPromise;
    await db.run('UPDATE urls SET clicks = clicks + 1 WHERE id = ?', [id]);
  }
};

// Get recent URLs up to limit
export const getRecentUrls = async (limit = 100) => {
  if (usePostgres) {
    try {
      const { rows } = await sql`
        SELECT id, original_url, clicks, created_at
        FROM urls
        ORDER BY created_at DESC
        LIMIT ${limit}
      `;
      return rows;
    } catch (error) {
      console.error('Postgres Get Recent Error:', error);
      throw error;
    }
  } else {
    const db = await dbPromise;
    const rows = await db.all(
      'SELECT id, original_url, clicks, created_at FROM urls ORDER BY created_at DESC LIMIT ?',
      [limit]
    );
    return rows;
  }
};

export default sql;
