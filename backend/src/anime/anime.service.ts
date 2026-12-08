import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAnimeDto } from './dto/create-anime.dto.js';
import { UpdateAnimeDto } from './dto/update-anime.dto.js';
import { seedAnime } from './anime.seed.js';

@Injectable()
export class AnimeService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE: Tambah anime baru
  async create(createAnimeDto: CreateAnimeDto) {
    const judul = createAnimeDto.judul.trim();

    const exists = await this.prisma.anime.findFirst({
      where: { judul: { equals: judul, mode: 'insensitive' } },
    });

    if (exists) {
      throw new ConflictException(
        `Anime dengan judul "${createAnimeDto.judul}" sudah terdaftar dalam katalog!`,
      );
    }

    return this.prisma.anime.create({
      data: {
        judul,
        tipe: createAnimeDto.tipe,
        episode: createAnimeDto.episode?.trim(),
        status: createAnimeDto.status,
        studio: createAnimeDto.studio?.trim(),
        genre: createAnimeDto.genre?.trim(),
        skor: createAnimeDto.skor,
        sinopsis: createAnimeDto.sinopsis?.trim(),
        gambar: createAnimeDto.gambar,
      },
    });
  }

  // READ ALL: Ambil seluruh anime
  findAll() {
    return this.prisma.anime.findMany({ orderBy: { id: 'asc' } });
  }

  // READ ONE: Ambil satu anime berdasarkan ID
  async findOne(id: number) {
    const anime = await this.prisma.anime.findUnique({ where: { id } });

    if (!anime) {
      throw new NotFoundException(
        `Data anime dengan ID ${id} tidak ditemukan.`,
      );
    }

    return anime;
  }

  // UPDATE: Memperbarui data anime (PATCH)
  async update(id: number, updateAnimeDto: UpdateAnimeDto) {
    const currentAnime = await this.prisma.anime.findUnique({ where: { id } });

    if (!currentAnime) {
      throw new NotFoundException(
        `Gagal memperbarui: Anime dengan ID ${id} tidak ditemukan.`,
      );
    }

    const judul = updateAnimeDto.judul?.trim();

    if (judul) {
      const duplicate = await this.prisma.anime.findFirst({
        where: {
          id: { not: id },
          judul: { equals: judul, mode: 'insensitive' },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          `Judul "${updateAnimeDto.judul}" sudah digunakan oleh anime lain!`,
        );
      }
    }

    return this.prisma.anime.update({
      where: { id },
      data: {
        judul,
        tipe: updateAnimeDto.tipe,
        episode: updateAnimeDto.episode?.trim(),
        status: updateAnimeDto.status,
        studio: updateAnimeDto.studio?.trim(),
        genre: updateAnimeDto.genre?.trim(),
        skor: updateAnimeDto.skor,
        sinopsis: updateAnimeDto.sinopsis?.trim(),
        gambar: updateAnimeDto.gambar,
      },
    });
  }

  // DELETE: Menghapus anime berdasarkan ID
  async remove(id: number) {
    const anime = await this.prisma.anime.findUnique({ where: { id } });

    if (!anime) {
      throw new NotFoundException(
        `Gagal menghapus: Anime dengan ID ${id} tidak ditemukan.`,
      );
    }

    await this.prisma.anime.delete({ where: { id } });

    return {
      message: `Anime "${anime.judul}" (ID: ${id}) berhasil dihapus.`,
      deletedId: id,
    };
  }

  // RESET: Pulihkan data sampel awal (opsional pembantu frontend)
  async reset() {
    await this.prisma.$transaction([
      this.prisma.anime.deleteMany(),
      this.prisma.anime.createMany({ data: seedAnime }),
    ]);

    return this.prisma.anime.findMany({ orderBy: { id: 'asc' } });
  }

  // STATISTIK: Total anime, rata-rata skor, dan jumlah per tipe (query lanjutan)
  async stats() {
    const [total, agregat, perTipe] = await Promise.all([
      this.prisma.anime.count(),
      this.prisma.anime.aggregate({ _avg: { skor: true } }),
      this.prisma.anime.groupBy({
        by: ['tipe'],
        _count: { _all: true },
        orderBy: { tipe: 'asc' },
      }),
    ]);

    const rataRata = agregat._avg.skor;

    return {
      total,
      rataRataSkor: rataRata === null ? 0 : Number(rataRata.toFixed(2)),
      perTipe: perTipe.map((item) => ({
        tipe: item.tipe,
        jumlah: item._count._all,
      })),
    };
  }
}
