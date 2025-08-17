import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as csv from 'csv-parser';

export interface Recipient {
  company: string;
  role: string;
  email: string;
}

@Injectable()
export class CsvService {
  async readCsv(filePath: string): Promise<Recipient[]> {
    const recipients: Recipient[] = [];

    return new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (row) => {
          // Ensure CSV headers: company, role, email
          recipients.push({
            company: row.company,
            role: row.role,
            email: row.email,
          });
        })
        .on('end', () => resolve(recipients))
        .on('error', reject);
    });
  }
}
