import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EmailService } from './email.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const emailService = app.get(EmailService);

  // Load recipients from CSV
  await emailService.loadRecipients('./info.csv');

  // Send first batch
  await emailService.sendNextBatch();

  // Send next batch
  await emailService.sendNextBatch();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
