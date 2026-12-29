import {
  Injectable,
  ServiceUnavailableException,
  BadGatewayException,
} from '@nestjs/common';
import { normalize, AnimeDraft } from './ai.normalize.js';

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const GEMINI_MODEL = 'gemini-3.5-flash-lite';

@Injectable()
export class AiService {
  // Mengubah deskripsi bebas menjadi draf data anime lewat API Gemini.
  async buatDrafAnime(deskripsi: string): Promise<AnimeDraft> {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new ServiceUnavailableException(
        'Layanan AI belum dikonfigurasi. Isi GEMINI_API_KEY di file .env backend.',
      );
    }

    let response: Response;

    try {
      response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: GEMINI_MODEL,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Kamu membantu mengisi data anime. Balas HANYA JSON valid tanpa penjelasan dengan field: ' +
                'judul (teks), tipe (TV/Movie/OVA/ONA), episode (teks), ' +
                'status (Sedang Tayang (Ongoing) atau Selesai Tayang (Finished Airing)), ' +
                'studio (teks), genre (teks), skor (angka 0-10), sinopsis (teks), ' +
                'gambar (salah satu: /OnePiece.webp, /attackontitan.webp, /jujutsukaisen.webp, /Naruto.webp). ' +
                'Jika informasi tidak ada, gunakan string kosong.',
            },
            {
              role: 'user',
              content: deskripsi,
            },
          ],
        }),
      });
    } catch {
      throw new BadGatewayException(
        'Layanan AI tidak dapat dihubungi. Periksa koneksi internet lalu coba lagi.',
      );
    }

    if (!response.ok) {
      if ([400, 401, 403].includes(response.status)) {
        throw new BadGatewayException(
          'Layanan AI menolak permintaan. Periksa GEMINI_API_KEY di file .env backend lalu coba lagi.',
        );
      }
      throw new BadGatewayException(
        `Layanan AI gagal memproses permintaan (status ${response.status}). Coba lagi beberapa saat.`,
      );
    }

    let isi: unknown;

    try {
      isi = await response.json();
    } catch {
      throw new BadGatewayException('Balasan layanan AI tidak dapat dibaca.');
    }

    const teks =
      (isi as { choices?: { message?: { content?: unknown } }[] })?.choices?.[0]
        ?.message?.content;

    if (typeof teks !== 'string') {
      throw new BadGatewayException('Balasan layanan AI tidak berisi teks.');
    }

    return normalize(teks);
  }
}
