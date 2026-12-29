export interface AnimeDraft {
  judul: string;
  tipe: 'TV' | 'Movie' | 'OVA' | 'ONA';
  episode: string;
  status: string;
  studio: string;
  genre: string;
  skor: number;
  sinopsis: string;
  gambar: string;
}

const TIPE_VALID = ['TV', 'Movie', 'OVA', 'ONA'];
const GAMBAR_VALID = [
  '/OnePiece.webp',
  '/attackontitan.webp',
  '/jujutsukaisen.webp',
  '/Naruto.webp',
];

// Nilai fallback dipakai bila field dari model tidak ada atau tidak sesuai format.
const FALLBACK: AnimeDraft = {
  judul: 'Judul belum diisi',
  tipe: 'TV',
  episode: '1',
  status: 'Sedang Tayang (Ongoing)',
  studio: 'Studio Independen',
  genre: 'Action',
  skor: 8,
  sinopsis: 'Belum ada sinopsis untuk anime ini.',
  gambar: '/OnePiece.webp',
};

function ambilTeks(nilai: unknown, fallback: string): string {
  if (typeof nilai !== 'string') {
    return fallback;
  }
  const teks = nilai.trim();
  return teks.length > 0 ? teks : fallback;
}

// Validasi ulang setiap field hasil model dan beri nilai fallback bila tidak cocok.
// Fungsi ini hanya mengembalikan objek dengan field yang sudah ditentukan,
// sehingga balasan mentah model tidak pernah diteruskan apa adanya.
export function normalize(raw: string): AnimeDraft {
  let data: Record<string, unknown> = {};

  try {
    // Model kadang membungkus JSON dengan teks atau code block.
    const awal = raw.indexOf('{');
    const akhir = raw.lastIndexOf('}');
    if (awal !== -1 && akhir > awal) {
      const parsed: unknown = JSON.parse(raw.slice(awal, akhir + 1));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        data = parsed as Record<string, unknown>;
      }
    }
  } catch {
    data = {};
  }

  const judul = ambilTeks(data.judul, FALLBACK.judul);

  const tipeMentah = ambilTeks(data.tipe, FALLBACK.tipe);
  const tipe = TIPE_VALID.includes(tipeMentah)
    ? (tipeMentah as AnimeDraft['tipe'])
    : FALLBACK.tipe;

  const statusMentah = ambilTeks(data.status, FALLBACK.status).toLowerCase();
  const status = statusMentah.includes('selesai') || statusMentah.includes('finished')
    ? 'Selesai Tayang (Finished Airing)'
    : 'Sedang Tayang (Ongoing)';

  const skorMentah = Number(data.skor);
  const skor =
    Number.isFinite(skorMentah) && skorMentah >= 0 && skorMentah <= 10
      ? Math.round(skorMentah * 100) / 100
      : FALLBACK.skor;

  const gambarMentah = ambilTeks(data.gambar, FALLBACK.gambar);
  const gambar = GAMBAR_VALID.includes(gambarMentah)
    ? gambarMentah
    : FALLBACK.gambar;

  return {
    judul: judul.length >= 2 ? judul : FALLBACK.judul,
    tipe,
    episode: ambilTeks(data.episode, FALLBACK.episode),
    status,
    studio: ambilTeks(data.studio, FALLBACK.studio),
    genre: ambilTeks(data.genre, FALLBACK.genre),
    skor,
    sinopsis: ambilTeks(data.sinopsis, FALLBACK.sinopsis),
    gambar,
  };
}
