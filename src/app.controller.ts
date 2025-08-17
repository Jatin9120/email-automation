import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';
import { EmailService } from './email.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly emailService: EmailService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('send-email')
  async sendEmailToRecruiter(@Body() recruiterData: {
    email: string;
    company: string;
    role: string;
    linkedin?: string;
    portfolio?: string;
    resumeLink?: string;
  }) {
    try {
      const result = await this.emailService.sendEmailToRecruiter(recruiterData);
      return {
        success: true,
        message: 'Email sent successfully',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send email',
        error: error.message
      };
    }
  }

  @Get('test-emails')
  async sendTestEmails() {
    try {
      const testRecipients = [
        {
          email: 'ashupal856@gmail.com',
          company: 'Test Company 1',
          role: 'Software Developer',
          linkedin: 'https://linkedin.com/in/jatingupta',
          portfolio: 'https://jatingupta.dev',
          resumeLink: 'https://jatingupta.dev/resume'
        },
        {
          email: 'jatingupta9905@gmail.com',
          company: 'Test Company 2',
          role: 'Full Stack Developer',
          linkedin: 'https://linkedin.com/in/jatingupta',
          portfolio: 'https://jatingupta.dev',
          resumeLink: 'https://jatingupta.dev/resume'
        }
      ];

      const results: any[] = [];
      for (const recipient of testRecipients) {
        try {
          const result = await this.emailService.sendEmailToRecruiter(recipient);
          results.push({
            success: true,
            data: result
          });
        } catch (error) {
          results.push({
            success: false,
            email: recipient.email,
            error: error.message
          });
        }
      }

      return {
        success: true,
        message: 'Test emails sent',
        results: results
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send test emails',
        error: error.message
      };
    }
  }

  @Post('send-all-emails')
  async sendAllEmails(@Body() request: { csvPath?: string }) {
    try {
      const csvPath = request.csvPath || './info.csv';
      
      await this.emailService.loadRecipients(csvPath);
      const result = await this.emailService.sendAllEmails();
      
      return {
        success: true,
        message: 'All emails sent successfully',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send all emails',
        error: error.message
      };
    }
  }

  @Post('resume-emails')
  async resumeEmails(@Body() request: { csvPath?: string; startBatch: number }) {
    try {
      const csvPath = request.csvPath || './info.csv';
      const startBatch = request.startBatch || 1;
      
      await this.emailService.loadRecipients(csvPath);
      const result = await this.emailService.resumeFromBatch(startBatch);
      
      return {
        success: true,
        message: `Resumed sending emails from batch ${startBatch}`,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to resume emails',
        error: error.message
      };
    }
  }

  @Post('send-bulk-emails')
  async sendBulkEmails(@Body() request: { csvPath?: string; batchSize?: number }) {
    try {
      const csvPath = request.csvPath || './info.csv';
      const batchSize = request.batchSize || 50;
      
      await this.emailService.loadRecipients(csvPath);
      const result = await this.emailService.sendNextBatch(batchSize);
      
      return {
        success: true,
        message: 'Bulk emails sent successfully',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send bulk emails',
        error: error.message
      };
    }
  }
}
