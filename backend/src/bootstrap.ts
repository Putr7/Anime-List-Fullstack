import { INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';

// Daftar origin frontend yang diizinkan, dipisah koma lewat environment variable CORS_ORIGIN.
// Contoh di production: CORS_ORIGIN="https://anime-list-putr7.vercel.app"
const allowedOrigins = (
  process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export function configureApp(app: INestApplication): void {
  // Security header (helmet)
  app.use(helmet());

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Request tanpa header Origin (curl, Postman, health check) tetap diizinkan.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Origin tidak diizinkan oleh CORS'));
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Authorization',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}
