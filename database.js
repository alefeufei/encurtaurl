import { sql } from '@vercel/postgres';

// Get URL by ID
export const getUrl = async (id) => {
  try {
    const { rows } = await sql`SELECT * FROM urls WHERE id = ${id}`;
    return rows[0];
  } catch (error) {
    console.error('Postgres Get Error:', error);
    throw error;
  }
};

// Save new URL
export const saveUrl = async (id, originalUrl) => {
  try {
    // Ensure table exists (safe in Postgres)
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
};

// Increment click count
export const incrementClicks = async (id) => {
  try {
    await sql`UPDATE urls SET clicks = clicks + 1 WHERE id = ${id}`;
  } catch (error) {
    console.error('Postgres Increment Error:', error);
    throw error;
  }
};

// Get recent URLs up to limit
export const getRecentUrls = async (limit = 100) => {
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
};

export default sql;
