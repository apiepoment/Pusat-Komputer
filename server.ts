import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface CatalogSummaryItem {
  id: string;
  name: string;
  family: string;
  category: string;
  sku: string;
  priceIdr: number;
  stock: number;
  shortSpecs: string;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'pusat-komputer-api',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/ai/assistant', async (req, res) => {
    try {
      const { message, catalog, history } = req.body as {
        message?: string;
        catalog?: CatalogSummaryItem[];
        history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      };

      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Layanan asisten AI belum dikonfigurasi. Pastikan GEMINI_API_KEY tersedia pada panel Secrets.',
        });
        return;
      }

      const safeCatalog = Array.isArray(catalog) ? catalog.slice(0, 30) : [];
      const catalogContext = safeCatalog
        .map(
          (item) =>
            `- [ID:${item.id}] ${item.name} | Seri: ${item.family} | Kategori: ${item.category} | SKU: ${item.sku} | Harga: Rp${Number(item.priceIdr).toLocaleString('id-ID')} | Stok: ${item.stock} unit | Spek: ${item.shortSpecs}`
        )
        .join('\n');

      const conversationHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((h) => `${h.role === 'user' ? 'Pelanggan' : 'Asisten'}: ${String(h.text).slice(0, 400)}`)
            .join('\n')
        : '';

      const systemInstruction = `Anda adalah Asisten Belanja resmi Pusat Komputer (spesialis perangkat teknologi ASUS-first di Indonesia).
Aturan ketat:
1. Jawab dalam Bahasa Indonesia yang ringkas, profesional, membantu, dan mudah dipindai.
2. HANYA rekomendasikan produk yang tercantum di daftar katalog terverifikasi di bawah ini. Jangan mengarang harga, stok, atau model yang tidak ada di katalog.
3. Jika budget atau kebutuhan pelanggan tidak memiliki kecocokan persis di katalog, katakan terus terang dan tawarkan opsi terdekat yang tersedia.
4. Sertakan kode ID produk dalam format [ID:xxx] saat menyebut produk yang direkomendasikan agar antarmuka bisa menampilkan tombol lihat detail.
5. Jangan membuat klaim diskon tambahan atau memproses pembayaran secara sepihak.`;

      const prompt = [
        'Katalog Terverifikasi Pusat Komputer:',
        catalogContext || '(Katalog kosong)',
        conversationHistory ? `\nRiwayat Percakapan:\n${conversationHistory}` : '',
        `\nPertanyaan Pelanggan: ${message.trim().slice(0, 800)}`,
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Asisten AI tidak mengembalikan jawaban. Silakan coba lagi.' });
        return;
      }

      const matchedIds = safeCatalog
        .filter((item) => reply.includes(`[ID:${item.id}]`) || reply.includes(item.sku))
        .map((item) => item.id);

      const cleanReply = reply.replace(/\[ID:[^\]]+\]/g, '').replace(/  +/g, ' ').trim();

      res.json({
        reply: cleanReply,
        recommendedIds: matchedIds,
      });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Terjadi kesalahan saat menghubungi layanan AI.';
      console.error('AI assistant error:', errMsg);
      res.status(500).json({ error: errMsg });
    }
  });

  app.post('/api/ai/generate-copy', async (req, res) => {
    try {
      const { productName, family, specs, tone } = req.body as {
        productName?: string;
        family?: string;
        specs?: string;
        tone?: string;
      };

      if (!productName || typeof productName !== 'string') {
        res.status(400).json({ error: 'Nama produk wajib diisi.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Layanan generator AI belum dikonfigurasi. Pastikan GEMINI_API_KEY tersedia pada panel Secrets.',
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Buatkan deskripsi produk e-commerce dan meta SEO dalam Bahasa Indonesia untuk:\nProduk: ${productName}\nSeri: ${family || 'ASUS'}\nSpesifikasi utama: ${specs || '-'}\nGaya bahasa: ${tone || 'Profesional, ringkas, informatif'}\n\nKembalikan dalam JSON valid dengan field: shortDescription (string maks 180 karakter), fullDescription (string 2 paragraf ringkas), seoTitle (string maks 65 karakter), seoDescription (string maks 155 karakter).`,
        system_instruction: 'Anda adalah copywriter e-commerce teknologi. Gunakan hanya fakta dari spesifikasi yang diberikan. Jangan mengarang angka harga atau garansi.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              shortDescription: { type: 'string' },
              fullDescription: { type: 'string' },
              seoTitle: { type: 'string' },
              seoDescription: { type: 'string' },
            },
            required: ['shortDescription', 'fullDescription', 'seoTitle', 'seoDescription'],
          },
        },
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Gagal membuat deskripsi produk.';
      console.error('AI copy error:', errMsg);
      res.status(500).json({ error: errMsg });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pusat Komputer server running at http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
