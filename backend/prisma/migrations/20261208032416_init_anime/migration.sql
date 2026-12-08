-- CreateTable
CREATE TABLE "anime" (
    "id" SERIAL NOT NULL,
    "judul" TEXT NOT NULL,
    "tipe" TEXT NOT NULL DEFAULT 'TV',
    "episode" TEXT NOT NULL DEFAULT '1',
    "status" TEXT NOT NULL DEFAULT 'Sedang Tayang (Ongoing)',
    "studio" TEXT NOT NULL DEFAULT 'Studio Independen',
    "genre" TEXT NOT NULL DEFAULT 'Action',
    "skor" DOUBLE PRECISION NOT NULL DEFAULT 8,
    "sinopsis" TEXT NOT NULL DEFAULT 'Belum ada sinopsis untuk anime ini.',
    "gambar" TEXT NOT NULL DEFAULT '/OnePiece.webp',

    CONSTRAINT "anime_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "anime_judul_key" ON "anime"("judul");
