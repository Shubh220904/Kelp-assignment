import fs from 'fs';
import readline from 'readline';
import { setNestedProperty } from '../../utils/objectUtils';

export class CsvParser {
    private filePath: string;

    constructor(filePath: string) {
        this.filePath = filePath;
    }

    // Stream and parse CSV in batches
    public async parse(onBatch: (batch: any[]) => Promise<void>, batchSize: number = 1000): Promise<void> {
        const fileStream = fs.createReadStream(this.filePath);

        const rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity,
        });

        let headers: string[] | null = null;
        let batch: any[] = [];

        for await (const line of rl) {
            if (!line.trim()) continue; // skip empty lines

            if (!headers) {
                headers = this.parseLine(line); // first non-empty line is header
                continue;
            }

            const values = this.parseLine(line);
            const record = this.mapValuesToSchema(headers, values);
            batch.push(record);

            if (batch.length >= batchSize) {
                await onBatch(batch);
                batch = [];
            }
        }

        if (batch.length > 0) {
            await onBatch(batch);
        }
    }

    // Handle commas and quotes
    private parseLine(line: string): string[] {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];

            if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    current += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current.trim());
        return result;
    }

    // Map flat headers like a.b to nested objects
    private mapValuesToSchema(headers: string[], values: string[]): any {
        const obj = {};
        headers.forEach((header, index) => {
            const value = values[index];
            const numValue = Number(value);
            const finalValue = !isNaN(numValue) && value !== '' ? numValue : value;

            setNestedProperty(obj, header, finalValue);
        });
        return obj;
    }
}
