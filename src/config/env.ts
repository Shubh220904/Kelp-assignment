import dotenv from 'dotenv';
dotenv.config(); // Load variables from .env

export const config = {
    // Server port
    port: process.env.PORT || 3000,
    // Full database URL (preferred in cloud envs)
    databaseUrl: process.env.DATABASE_URL,
    // Fallback discrete DB settings
    db: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_NAME || 'kelp_db',
    },
    // CSV path to process
    csvFilePath: process.env.CSV_FILE_PATH || './large_users.csv',
};


