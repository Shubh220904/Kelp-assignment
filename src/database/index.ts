import { Pool } from 'pg';
import { config } from '../config/env';

// Create a connection pool; prefer DATABASE_URL, otherwise use discrete config
const pool = new Pool(
    config.databaseUrl
        ? {
            connectionString: config.databaseUrl,
            ssl: {
                rejectUnauthorized: false,
            },
        }
        : config.db
);

// Simple query helper
export const query = (text: string, params?: any[]) => pool.query(text, params);

// Initialize schema (idempotent)
export const initDb = async () => {
    const client = await pool.connect();
    try {
        console.log('Initializing database...');
        await client.query(`
      CREATE TABLE IF NOT EXISTS public.users (
        id serial4 NOT NULL,
        "name" varchar NOT NULL,
        age int4 NOT NULL,
        address jsonb NULL,
        additional_info jsonb NULL,
        CONSTRAINT users_pkey PRIMARY KEY (id)
      );
    `);
        console.log('Database initialized successfully.');
    } catch (error) {
        console.error('Error initializing database:', error);
        throw error;
    } finally {
        client.release();
    }
};

// Expose pool for advanced use
export const getPool = () => pool;
