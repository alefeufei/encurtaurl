import { kv } from '@vercel/kv';

// Get URL by ID
export const getUrl = async (id) => {
  try {
    const data = await kv.hgetall(`url:${id}`);
    return data;
  } catch (error) {
    console.error('KV Get Error:', error);
    throw error;
  }
};

// Save new URL
export const saveUrl = async (id, originalUrl) => {
  try {
    const urlData = {
      id,
      original_url: originalUrl,
      clicks: 0,
      created_at: new Date().toISOString()
    };
    await kv.hset(`url:${id}`, urlData);
    return urlData;
  } catch (error) {
    console.error('KV Save Error:', error);
    throw error;
  }
};

// Increment click count
export const incrementClicks = async (id) => {
  try {
    await kv.hincrby(`url:${id}`, 'clicks', 1);
  } catch (error) {
    console.error('KV Increment Error:', error);
    throw error;
  }
};

export default kv;

