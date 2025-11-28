import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './config/env';

// Swagger/OpenAPI configuration
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'CSV to JSON Converter API',
            version: '1.0.0',
            description: 'API to upload CSV files, convert them to JSON, and store them in PostgreSQL.',
        },
        // Server URL for local docs
        servers: [
            {
                url: `http://localhost:${config.port}`,
            },
        ],
    },
    // Files to scan for Swagger annotations
    apis: ['./src/app.ts'],
};

// Generated OpenAPI specs
export const specs = swaggerJsdoc(options);
