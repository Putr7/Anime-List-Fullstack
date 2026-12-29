import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { AnimeDraftDto } from './dto/anime-draft.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // Endpoint AI dilindungi JWT, sama seperti endpoint tulis anime.
  @Post('anime-draft')
  @UseGuards(JwtAuthGuard)
  animeDraft(@Body() dto: AnimeDraftDto) {
    return this.aiService.buatDrafAnime(dto.deskripsi);
  }
}
