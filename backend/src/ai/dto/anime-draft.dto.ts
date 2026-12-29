import { IsNotEmpty, IsString, MinLength, MaxLength } from 'class-validator';

export class AnimeDraftDto {
  @IsNotEmpty({ message: 'Deskripsi anime wajib diisi' })
  @IsString({ message: 'Deskripsi harus berupa teks' })
  @MinLength(5, { message: 'Deskripsi minimal 5 karakter' })
  @MaxLength(500, { message: 'Deskripsi maksimal 500 karakter' })
  deskripsi: string;
}
