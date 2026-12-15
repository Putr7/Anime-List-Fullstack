import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // REGISTER: simpan user baru dengan password yang sudah di-hash bcrypt
  async register(dto: RegisterDto) {
    const username = dto.username.trim();

    const exists = await this.prisma.user.findUnique({ where: { username } });
    if (exists) {
      throw new ConflictException(`Username "${username}" sudah terdaftar.`);
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { username, password: hashedPassword },
    });

    return { id: user.id, username: user.username };
  }

  // LOGIN: cek password dengan bcrypt, lalu terbitkan JWT
  async login(dto: LoginDto) {
    const username = dto.username.trim();
    const user = await this.prisma.user.findUnique({ where: { username } });

    if (!user) {
      throw new UnauthorizedException('Username atau password salah.');
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Username atau password salah.');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      username: user.username,
    });

    return { accessToken };
  }
}
