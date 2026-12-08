import { Module } from '@nestjs/common';
import { AnimeService } from './anime.service.js';
import { AnimeController } from './anime.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [AnimeController],
  providers: [AnimeService],
  exports: [AnimeService],
})
export class AnimeModule {}
