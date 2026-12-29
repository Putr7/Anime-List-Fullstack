import { useState } from 'react';

function AnimeForm({ onAddAnime, editingAnime, onUpdateAnime, onCancelEdit, onAiDraft }) {
  const [formData, setFormData] = useState(() => {
    if (editingAnime) {
      return {
        judul: editingAnime.judul || '',
        tipe: editingAnime.tipe || 'TV',
        episode: editingAnime.episode || '',
        status: editingAnime.status || 'Sedang Tayang (Ongoing)',
        studio: editingAnime.studio || '',
        genre: editingAnime.genre || '',
        skor: editingAnime.skor !== undefined ? String(editingAnime.skor) : '8.00',
        sinopsis: editingAnime.sinopsis || '',
        gambar: editingAnime.gambar || '/OnePiece.webp'
      };
    }
    return {
      judul: '',
      tipe: 'TV',
      episode: '',
      status: 'Sedang Tayang (Ongoing)',
      studio: '',
      genre: 'Action',
      skor: '8.00',
      sinopsis: '',
      gambar: '/OnePiece.webp'
    };
  });

  const [error, setError] = useState('');
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // AI hanya mengisi form sebagai draf. Data baru tersimpan setelah pengguna menekan tombol simpan.
  const handleAiFill = async () => {
    if (!aiText.trim()) {
      setError('Tulis deskripsi anime terlebih dahulu untuk AI.');
      return;
    }

    setAiLoading(true);
    setError('');

    try {
      const draft = await onAiDraft(aiText.trim());
      setFormData((prev) => ({
        ...prev,
        judul: draft.judul,
        tipe: draft.tipe,
        episode: draft.episode,
        status: draft.status,
        studio: draft.studio,
        genre: draft.genre,
        skor: String(draft.skor),
        sinopsis: draft.sinopsis,
        gambar: draft.gambar,
      }));
    } catch (err) {
      setError(err.message || 'Gagal meminta draf AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    if (error && name === 'judul') {
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.judul.trim()) {
      setError('Nama judul anime wajib diisi!');
      return;
    }

    const payload = {
      judul: formData.judul.trim(),
      tipe: formData.tipe,
      episode: formData.episode.trim() || '1',
      status: formData.status,
      studio: formData.studio.trim() || 'Studio Independen',
      genre: formData.genre.trim() || 'Action',
      skor: parseFloat(formData.skor) || 8.0,
      sinopsis: formData.sinopsis.trim() || 'Belum ada sinopsis untuk anime ini.',
      gambar: formData.gambar || '/OnePiece.webp'
    };

    try {
      if (editingAnime) {
        await onUpdateAnime(editingAnime.id, payload);
      } else {
        await onAddAnime(payload);
        setFormData({
          judul: '',
          tipe: 'TV',
          episode: '',
          status: 'Sedang Tayang (Ongoing)',
          studio: '',
          genre: 'Action',
          skor: '8.00',
          sinopsis: '',
          gambar: '/OnePiece.webp'
        });
      }
      setError('');
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat memproses data.');
    }
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2>{editingAnime ? 'Edit Data Anime' : 'Tambah Anime Baru'}</h2>
        <p>
          {editingAnime
            ? `Mengubah data untuk anime: "${editingAnime.judul}"`
            : 'Gunakan form di bawah ini untuk menambahkan entitas anime baru ke katalog backend.'}
        </p>
      </div>

      <div className="anime-form" style={{ marginBottom: '16px' }}>
        <div className="form-group form-group-full">
          <label htmlFor="form-ai">Deskripsi Anime (Isi otomatis dengan AI)</label>
          <textarea
            id="form-ai"
            rows="2"
            value={aiText}
            onChange={(e) => setAiText(e.target.value)}
            placeholder="Contoh: anime action tentang bajak laut yang mencari harta karun, 1000+ episode, studio Toei Animation"
          />
        </div>
        <div className="form-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleAiFill}
            disabled={aiLoading}
          >
            {aiLoading ? 'Memproses...' : 'Isi Form dengan AI'}
          </button>
        </div>
      </div>

      <form className="anime-form" onSubmit={handleSubmit}>
        {error && <div className="form-error-alert">{error}</div>}

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="form-judul">
              Judul Anime <span className="required">*</span>
            </label>
            <input
              type="text"
              id="form-judul"
              name="judul"
              value={formData.judul}
              onChange={handleChange}
              placeholder="Contoh: Demon Slayer: Kimetsu no Yaiba"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="form-tipe">Tipe</label>
            <select
              id="form-tipe"
              name="tipe"
              value={formData.tipe}
              onChange={handleChange}
            >
              <option value="TV">TV</option>
              <option value="Movie">Movie</option>
              <option value="OVA">OVA</option>
              <option value="ONA">ONA</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="form-episode">Jumlah Episode</label>
            <input
              type="text"
              id="form-episode"
              name="episode"
              value={formData.episode}
              onChange={handleChange}
              placeholder="Contoh: 12 atau 24 atau 1000+"
            />
          </div>

          <div className="form-group">
            <label htmlFor="form-status">Status Penayangan</label>
            <select
              id="form-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Sedang Tayang (Ongoing)">Sedang Tayang (Ongoing)</option>
              <option value="Selesai Tayang (Finished Airing)">Selesai Tayang (Finished Airing)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="form-studio">Studio Produksi</label>
            <input
              type="text"
              id="form-studio"
              name="studio"
              value={formData.studio}
              onChange={handleChange}
              placeholder="Contoh: ufotable / MAPPA"
            />
          </div>

          <div className="form-group">
            <label htmlFor="form-genre">Genre</label>
            <input
              type="text"
              id="form-genre"
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              placeholder="Contoh: Action, Fantasy, Shounen"
            />
          </div>

          <div className="form-group">
            <label htmlFor="form-skor">Skor / Rating (0 - 10)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="10"
              id="form-skor"
              name="skor"
              value={formData.skor}
              onChange={handleChange}
              placeholder="Contoh: 8.75"
            />
          </div>

          <div className="form-group">
            <label htmlFor="form-gambar">Pilih Poster Sampel / URL</label>
            <select
              id="form-gambar"
              name="gambar"
              value={formData.gambar}
              onChange={handleChange}
            >
              <option value="/OnePiece.webp">Poster One Piece</option>
              <option value="/attackontitan.webp">Poster Attack on Titan</option>
              <option value="/jujutsukaisen.webp">Poster Jujutsu Kaisen</option>
              <option value="/Naruto.webp">Poster Naruto</option>
            </select>
          </div>
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="form-sinopsis">Sinopsis Singkat</label>
          <textarea
            id="form-sinopsis"
            name="sinopsis"
            rows="3"
            value={formData.sinopsis}
            onChange={handleChange}
            placeholder="Tulis ringkasan atau sinopsis anime di sini..."
          />
        </div>

        <div className="form-actions">
          {editingAnime && (
            <button
              type="button"
              className="btn-cancel"
              onClick={onCancelEdit}
            >
              Batal
            </button>
          )}
          <button type="submit" className="btn-submit">
            {editingAnime ? 'Simpan Perubahan' : 'Tambah Anime'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AnimeForm;
