import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

import pMap from 'p-map';
import { CsvService, Recipient } from './csv.service';

@Injectable()
export class EmailService {
  private recipients: Recipient[] = [];
  private lastIndex = 0; // track how many emails were sent

  constructor(
    private mailerService: MailerService,
    private csvService: CsvService,
  ) {}

  // Send email to individual recruiter
  async sendEmailToRecruiter(recruiterData: {
    email: string;
    company: string;
    role: string;
    linkedin?: string;
    portfolio?: string;
    resumeLink?: string;
  }) {
    try {
      const result = await this.mailerService.sendMail({
        to: recruiterData.email,
        subject: `Application for ${recruiterData.role} at ${recruiterData.company}`,
        template: 'job-application',
        context: {
          company: recruiterData.company,
          role: recruiterData.role,
          linkedin: recruiterData.linkedin || 'https://linkedin.com/in/your-profile',
          portfolio: recruiterData.portfolio || 'https://your-portfolio.com',
          resumeLink: recruiterData.resumeLink || 'https://your-resume-link.com'
        },
        attachments: [
          {
            filename: 'Jatin_Gupta_Resume.pdf',
            path: './resume/Jatin_Gupta_Resume.pdf',
          },
        ],
      });

      console.log(`Email sent successfully to ${recruiterData.email} at ${recruiterData.company}`);
      return {
        email: recruiterData.email,
        company: recruiterData.company,
        role: recruiterData.role,
        status: 'sent',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Failed to send email to ${recruiterData.email}:`, error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  // Load recipients from CSV
  async loadRecipients(csvPath: string) {
    this.recipients = await this.csvService.readCsv(csvPath);
    console.log(`Loaded ${this.recipients.length} recipients`);
  }

  // Send next batch of emails
  async sendNextBatch(batchSize = 50) {
    if (this.lastIndex >= this.recipients.length) {
      return { message: 'All emails sent!' };
    }

    const batch = this.recipients.slice(
      this.lastIndex,
      this.lastIndex + batchSize,
    );

    await pMap(
      batch,
      async (recipient) => {
        try {
          await this.mailerService.sendMail({
            to: recipient.email,
            subject: `Application for ${recipient.role} at ${recipient.company}`,
            template: 'job-application',
            context: { 
              company: recipient.company, 
              role: recipient.role,
              linkedin: 'https://linkedin.com/in/your-profile',
              portfolio: 'https://your-portfolio.com',
              resumeLink: 'https://your-resume-link.com'
            },
            attachments: [
              {
                filename: 'Resume.pdf',
                path: './resume/Jatin_Gupta_Resume.pdf',
              },
            ],
          });
          console.log(`Sent email to ${recipient.email}`);
        } catch (err) {
          console.error(`Failed for ${recipient.email}:`, err);
        }
      },
      { concurrency: 10 }, // Send 10 emails at a time to avoid Gmail limits
    );

    this.lastIndex += batch.length;
    return {
      message: `${batch.length} emails sent`,
      nextIndex: this.lastIndex,
    };
  }
}
