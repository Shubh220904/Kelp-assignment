import { CsvParser } from '../csv/CsvParser';
import { query } from '../../database';

export class UserService {
    public async processCsvFile(filePath: string): Promise<Record<string, number>> {
        console.log(`Starting CSV processing for file: ${filePath}`);
        const parser = new CsvParser(filePath);

        // Parse CSV and persist each batch
        await parser.parse(async (batch) => {
            await this.saveBatch(batch);
        });

        console.log('CSV processing completed.');
        return await this.getAgeDistribution();
    }

    // Insert batch into DB using parameterized placeholders
    private async saveBatch(batch: any[]): Promise<void> {
        if (batch.length === 0) return;

        const values: any[] = [];
        const placeholders: string[] = [];
        let paramIndex = 1;

        for (const record of batch) {
            const { name, age, address, ...additionalInfo } = record;

            const fullName = `${name?.firstName || ''} ${name?.lastName || ''}`.trim();
            const ageVal = typeof age === 'number' ? age : 0;

            values.push(fullName, ageVal, JSON.stringify(address), JSON.stringify(additionalInfo));

            placeholders.push(`($${paramIndex}, $${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3})`);
            paramIndex += 4;
        }

        const queryText = `
      INSERT INTO public.users (name, age, address, additional_info)
      VALUES ${placeholders.join(', ')}
    `;

        try {
            await query(queryText, values);
        } catch (error) {
            console.error('Error inserting batch:', error);
            throw error;
        }
    }

    // Calculate age-group percentage distribution
    public async getAgeDistribution(): Promise<Record<string, number>> {
        const sql = `
      SELECT
        CASE
          WHEN age < 20 THEN '< 20'
          WHEN age >= 20 AND age < 40 THEN '20 to 40'
          WHEN age >= 40 AND age <= 60 THEN '40 to 60'
          WHEN age > 60 THEN '> 60'
        END as age_group,
        COUNT(*) as count
      FROM public.users
      GROUP BY age_group
    `;

        const result = await query(sql);
        const totalCountRes = await query('SELECT COUNT(*) as total FROM public.users');
        const totalCount = parseInt(totalCountRes.rows[0].total);

        const distribution: Record<string, number> = {
            '< 20': 0,
            '20 to 40': 0,
            '40 to 60': 0,
            '> 60': 0
        };

        result.rows.forEach(row => {
            if (row.age_group) {
                distribution[row.age_group] = parseFloat(((parseInt(row.count) / totalCount) * 100).toFixed(2));
            }
        });

        console.log('\nAge-Group % Distribution');
        for (const [group, percentage] of Object.entries(distribution)) {
            console.log(`${group}\t${percentage}`);
        }

        return distribution;
    }
}
