import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { UserService } from './modules/users/UserService';
import { config } from './config/env';
import { specs } from './swagger';

const app = express();
const userService = new UserService();

// Parse JSON bodies
app.use(express.json());
// Serve Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Health/root endpoint
app.get('/', (req, res) => {
    res.send('CSV to JSON Converter API is running. Visit /api-docs for documentation.');
});

/**
 * @swagger
 * /api/users/upload:
 *   post:
 *     summary: Trigger CSV processing
 *     description: Reads the configured CSV file, parses it, and uploads data to the database.
 *     responses:
 *       200:
 *         description: CSV processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       500:
 *         description: Internal Server Error
 */
// Process CSV and return age distribution
app.post('/api/users/upload', async (req, res) => {
    try {
        const ageDistribution = await userService.processCsvFile(config.csvFilePath);
        res.status(200).json({
            message: 'CSV processed successfully',
            ageDistribution
        });
    } catch (error) {
        console.error('Error processing CSV:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default app;

