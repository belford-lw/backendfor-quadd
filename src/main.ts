import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
// 🔄 ESKI IMPORTNI MANA BUNDAY TOZA HOLATGA ALMASHTIRING:
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Cookie-parser ni ulaymiz (Xato butunlay yo'qoladi!)
  app.use(cookieParser());

  // 2. CORS ni sozlaymiz
  app.enableCors({
    origin: 'http://localhost:5173', // Frontend manzili
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true, // Frontendga cookie yuborishga ruxsat beradi
    allowedHeaders: 'Content-Type,Authorization',
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
