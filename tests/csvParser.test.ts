import { CsvParser } from '../src/modules/csv/CsvParser';
import fs from 'fs';
import path from 'path';

// Tests for streaming CSV parser
describe('CsvParser', () => {
    const testFilePath = path.join(__dirname, 'test.csv');

    afterEach(() => {
        // Cleanup temp test file
        if (fs.existsSync(testFilePath)) {
            fs.unlinkSync(testFilePath);
        }
    });

    it('should parse simple CSV correctly', async () => {
        // Test case for parsing a simple CSV file with nested fields
        const csvContent = 'name.first,age\nJohn,30\nJane,25';
        fs.writeFileSync(testFilePath, csvContent);

        const parser = new CsvParser(testFilePath);
        const batchSpy = jest.fn();

        await parser.parse(batchSpy);

        expect(batchSpy).toHaveBeenCalledTimes(1);
        expect(batchSpy).toHaveBeenCalledWith([
            { name: { first: 'John' }, age: 30 },
            { name: { first: 'Jane' }, age: 25 },
        ]);
    });

    it('should handle quoted fields with commas', async () => {
        // Test case for handling quoted fields containing commas
        const csvContent = 'name,description\n"Doe, John", "A person, with commas"';
        fs.writeFileSync(testFilePath, csvContent);

        const parser = new CsvParser(testFilePath);
        const batchSpy = jest.fn();

        await parser.parse(batchSpy);

        expect(batchSpy).toHaveBeenCalledWith([
            { name: 'Doe, John', description: 'A person, with commas' },
        ]);
    });

    it('should handle escaped quotes', async () => {
        // Test case for handling escaped quotes within fields
        const csvContent = 'quote\n"He said ""Hello"""';
        fs.writeFileSync(testFilePath, csvContent);

        const parser = new CsvParser(testFilePath);
        const batchSpy = jest.fn();

        await parser.parse(batchSpy);

        expect(batchSpy).toHaveBeenCalledWith([
            { quote: 'He said "Hello"' },
        ]);
    });
});
