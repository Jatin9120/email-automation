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

  // Send ALL emails using batch strategy with long delays
  async sendAllEmails() {
    if (this.recipients.length === 0) {
      throw new Error('No recipients loaded. Please load recipients first.');
    }

    console.log(`Starting to send ${this.recipients.length} emails using batch strategy...`);
    const startTime = Date.now();

    try {
      let successCount = 0;
      let failureCount = 0;

      // Batch strategy settings
      const emailsPerBatch = 100;  // Send 100 emails per batch
      const delayBetweenBatches = 15 * 60 * 1000; // 15 minutes between batches
      const totalBatches = Math.ceil(this.recipients.length / emailsPerBatch);

      console.log(`📧 Strategy: ${emailsPerBatch} emails per batch, ${totalBatches} total batches`);
      console.log(`⏱️  Delay between batches: ${delayBetweenBatches/60000} minutes`);
      console.log(`📅 Estimated completion: ${Math.ceil(totalBatches * delayBetweenBatches/60000)} minutes`);

      // Process emails in batches with long delays
      for (let i = 0; i < this.recipients.length; i += emailsPerBatch) {
        const batch = this.recipients.slice(i, i + emailsPerBatch);
        const batchNumber = Math.floor(i / emailsPerBatch) + 1;
        
        console.log(`\n🔄 Processing batch ${batchNumber}/${totalBatches} (${batch.length} emails)`);
        console.log(`📊 Progress: ${i}/${this.recipients.length} emails processed`);
        console.log(`⏰ Current time: ${new Date().toLocaleTimeString()}`);
        
        // Send emails in current batch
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
                    filename: 'Jatin_Gupta_Resume.pdf',
                    path: './resume/Jatin_Gupta_Resume.pdf',
                  },
                ],
              });
              successCount++;
              console.log(`✅ [${successCount}/${this.recipients.length}] Sent to ${recipient.email}`);
            } catch (err) {
              failureCount++;
              console.error(`❌ [${failureCount} failed] ${recipient.email}: ${err.message}`);
            }
          },
          { concurrency: 5 }, // Send 5 emails at a time within each batch
        );

        console.log(`\n🎯 Batch ${batchNumber} completed!`);
        console.log(`✅ Success: ${successCount} emails`);
        console.log(`❌ Failed: ${failureCount} emails`);

        // Wait before next batch (unless this is the last batch)
        if (i + emailsPerBatch < this.recipients.length) {
          const nextBatchTime = new Date(Date.now() + delayBetweenBatches);
          console.log(`⏳ Waiting ${delayBetweenBatches/60000} minutes until ${nextBatchTime.toLocaleTimeString()}`);
          console.log(`💡 You can stop the process and resume later if needed`);
          
          // Wait for the specified delay
          await new Promise(resolve => setTimeout(resolve, delayBetweenBatches));
          
          console.log(`\n🚀 Resuming with next batch...`);
        }
      }

      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000; // in seconds
      
      console.log(`\n🎉 All batches completed successfully!`);
      console.log(`✅ Total Success: ${successCount} emails`);
      console.log(`❌ Total Failed: ${failureCount} emails`);
      console.log(`⏱️  Total time: ${Math.floor(duration/3600)}h ${Math.floor((duration%3600)/60)}m ${Math.floor(duration%60)}s`);
      
      return {
        message: `All batches completed successfully!`,
        totalEmails: this.recipients.length,
        successCount,
        failureCount,
        totalBatches,
        duration: `${Math.floor(duration/3600)}h ${Math.floor((duration%3600)/60)}m ${Math.floor(duration%60)}s`,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error sending emails:', error);
      throw new Error(`Failed to send emails: ${error.message}`);
    }
  }

  // Resume sending from a specific batch (useful if process was interrupted)
  async resumeFromBatch(startBatch: number) {
    if (this.recipients.length === 0) {
      throw new Error('No recipients loaded. Please load recipients first.');
    }

    const emailsPerBatch = 100;
    const startIndex = (startBatch - 1) * emailsPerBatch;
    
    if (startIndex >= this.recipients.length) {
      throw new Error(`Batch ${startBatch} is beyond the total number of recipients`);
    }

    console.log(`Resuming from batch ${startBatch} (starting from email ${startIndex + 1})`);
    
    // Create a new recipients array starting from the specified batch
    const remainingRecipients = this.recipients.slice(startIndex);
    this.recipients = remainingRecipients;
    
    return this.sendAllEmails();
  }

  // Send next batch of emails
  async sendNextBatch(batchSize = 1000) {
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
      totalRemaining: this.recipients.length - this.lastIndex
    };
  }

  // Generate HTML email content
  private generateEmailHTML(company: string, role: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="utf-8">
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .content { padding: 20px 0; }
              .signature { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; }
              .contact-info { background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
              .links { margin-top: 20px; }
              .links a { color: #007bff; text-decoration: none; }
          </style>
      </head>
      <body>
          <div class="content">
              <p>Dear Hiring Team at <strong>${company}</strong>,</p>
              
              <p>I'm excited about the opportunity to join as a <strong>${role}</strong>. With experience in React Native, JavaScript, and TypeScript, along with a strong backend foundation in NestJS, Node.js, PostgreSQL, and Prisma ORM, I believe I can add value to building scalable international billing and payment solutions for SaaS businesses.</p>
              
              <p>At Lifease Solutions LLP, I've developed and maintained NestJS microservices with Redis, Kafka, and AWS—focusing on secure authentication, event-driven architectures, and high-performance APIs. I also have experience building cross-platform mobile applications in React Native, where I worked on responsive UIs, smooth API integrations, and performance optimization. Previously, at Big Oh Tech, I contributed to enterprise-scale backend systems using NestJS and PostgreSQL.</p>
              
              <p>Please find my resume attached. I'd be happy to share more details about my work and discuss how I can contribute to your mission.</p>
              
              <div class="signature">
                  <p><strong>Best regards,</strong><br>
                  <strong>Jatin Gupta</strong><br>
                  Software Developer</p>
                  
                  <div class="contact-info">
                      <p>📞 +91-9120559905<br>
                      ✉️ jatinguptaworks@gmail.com<br>
                      🌍 Noida Sec 62, India (Open to Remote)</p>
                  </div>
                  
                  <div class="links">
                      <p><strong>LinkedIn:</strong> <a href="https://linkedin.com/in/your-profile">https://linkedin.com/in/your-profile</a><br>
                      <strong>Portfolio:</strong> <a href="https://your-portfolio.com">https://your-portfolio.com</a><br>
                      <strong>Resume:</strong> <a href="https://your-resume-link.com">https://your-resume-link.com</a></p>
                  </div>
              </div>
          </div>
      </body>
      </html>
    `;
  }
}
