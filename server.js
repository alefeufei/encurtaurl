import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { getUrl, saveUrl, incrementClicks, getRecentUrls } from './database.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

// Create short URL
app.post('/api/shorten', async (req, res) => {
  const { originalUrl } = req.body;

  if (!originalUrl) {
    return res.status(400).json({ error: 'A URL original é obrigatória' });
  }

  try {
    new URL(originalUrl);
  } catch (e) {
    return res.status(400).json({ error: 'URL inválida. Comece com http:// ou https://' });
  }

  try {
    const id = nanoid(6);
    await saveUrl(id, originalUrl);
    
    const protocol = req.protocol;
    const host = req.get('host');
    const shortUrl = `${protocol}://${host}/${id}`;

    res.status(201).json({ id, originalUrl, shortUrl });
  } catch (error) {
    console.error('Error shortening URL:', error);
    res.status(500).json({ error: 'Erro ao encurtar a URL' });
  }
});

// Get recent 100 URLs with click counts
app.get('/api/urls', async (req, res) => {
  try {
    const urls = await getRecentUrls(100);
    const protocol = req.protocol;
    const host = req.get('host');

    const formattedUrls = urls.map(u => ({
      ...u,
      shortUrl: `${protocol}://${host}/${u.id}`
    }));

    res.json(formattedUrls);
  } catch (error) {
    console.error('Error fetching recent URLs:', error);
    res.status(500).json({ error: 'Erro ao buscar lista de URLs' });
  }
});

// Redirect short URL
app.get('/:shortId', async (req, res) => {
  const { shortId } = req.params;

  try {
    const urlData = await getUrl(shortId);

    if (urlData) {
      await incrementClicks(shortId);
      res.redirect(urlData.original_url);
    } else {
      res.status(404).send('<h1>URL não encontrada</h1><p><a href="/">Voltar ao Início</a></p>');
    }
  } catch (error) {
    console.error('Error fetching URL:', error);
    res.status(500).send('Erro no servidor');
  }
});

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;
