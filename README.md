<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

# Bulk Email Application

A NestJS application for sending job application emails to recruiters, either individually or in bulk from CSV files.

## Features

- **Individual Email Sending**: Send emails to specific recruiters with custom company and role details
- **Bulk Email Sending**: Send emails to multiple recipients from CSV files
- **Email Templates**: Uses Handlebars templates with dynamic content
- **Resume Attachments**: Automatically attaches your resume to each email
- **Rate Limiting**: Built-in concurrency control to avoid email provider limits

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure email settings** in `src/app.module.ts`:
   - Update `user` with your Gmail address
   - Update `pass` with your Gmail App Password (16-character)
   - Update `from` field with your name and email

3. **Start the application:**
   ```bash
   npm run start:dev
   ```

## API Endpoints

### 1. Send Email to Individual Recruiter
**POST** `/send-email`

Send an email to a specific recruiter with their details.

**Request Body:**
```json
{
  "email": "recruiter@company.com",
  "company": "Tech Company Inc",
  "role": "Senior Software Developer",
  "linkedin": "https://linkedin.com/in/your-profile",
  "portfolio": "https://your-portfolio.com",
  "resumeLink": "https://your-resume-link.com"
}
```

**Required fields:**
- `email`: Recruiter's email address
- `company`: Company name
- `role`: Job role/position

**Optional fields:**
- `linkedin`: Your LinkedIn profile URL
- `portfolio`: Your portfolio website
- `resumeLink`: Direct link to your resume

### 2. Send Bulk Emails from CSV
**POST** `/send-bulk-emails`

Send emails to multiple recipients from a CSV file.

**Request Body:**
```json
{
  "csvPath": "./info.csv",
  "batchSize": 25
}
```

**Parameters:**
- `csvPath`: Path to CSV file (default: `./info.csv`)
- `batchSize`: Number of emails to send per batch (default: 50)

### 3. Application Status
**GET** `/`

Check if the application is running.

## CSV Format

Your CSV file should have the following columns:
```csv
email,company,role
recruiter1@company1.com,Company 1,Software Developer
recruiter2@company2.com,Company 2,Full Stack Developer
```

## Email Template

The application uses the `job-application.hbs` template located in `src/templates/`. The template automatically includes:
- Company name
- Job role
- Your contact information
- Resume attachment

## Usage Examples

### Using cURL

**Send individual email:**
```bash
curl -X POST http://localhost:3000/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "hr@techcompany.com",
    "company": "Tech Company",
    "role": "Senior Developer"
  }'
```

**Send bulk emails:**
```bash
curl -X POST http://localhost:3000/send-bulk-emails \
  -H "Content-Type: application/json" \
  -d '{"batchSize": 10}'
```

### Using the test file

Use the `test-api.http` file with VS Code REST Client extension or import it into Postman for easy testing.

## Important Notes

1. **Gmail App Password**: You need to generate a 16-character App Password from your Google Account settings
2. **Rate Limits**: The application sends emails with concurrency control to avoid hitting Gmail's sending limits
3. **Resume Path**: Make sure your resume is located at `./resume/Jatin_Gupta_Resume.pdf`
4. **Template Variables**: Update the default LinkedIn, portfolio, and resume links in the email service

## Error Handling

The application includes comprehensive error handling:
- Invalid email addresses
- Email sending failures
- CSV parsing errors
- Network issues

All errors are logged and returned with appropriate HTTP status codes.

## Development

- **Build:** `npm run build`
- **Test:** `npm run test`
- **Lint:** `npm run lint`
- **Format:** `npm run format`
