import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AnimeModule } from './anime/anime.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AiModule } from './ai/ai.module.js';

@Module({
  imports: [AnimeModule, AuthModule, AiModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
