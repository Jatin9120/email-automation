import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { EmailService } from './email.service';
import { CsvService } from './csv.service';

@Module({
  imports: [
    MailerModule.forRoot({
      transport: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // TLS
        auth: {
          // TODO: Replace with your actual Gmail credentials
          user: 'jatinguptajg34@gmail.com', // ← Your Gmail address (correct!)
          pass: 'oiva hwdk zhvo ghvh'
        },
      },
      defaults: {
        from: '"Jatin Gupta" <jatinguptajg34@gmail.com>', // ← Fixed format
      },
      template: {
        dir: process.cwd() + '/dist/templates', // Use dist directory for templates
        adapter: new HandlebarsAdapter(),
        options: { strict: true },
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService, EmailService, CsvService],
})
export class AppModule {}
