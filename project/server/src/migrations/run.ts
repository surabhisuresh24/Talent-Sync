// import { readFileSync } from 'fs';
// import { fileURLToPath } from 'url';
// import { dirname, join } from 'path';
// import { pool } from '../config/database.js';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = dirname(__filename);

// async function runMigrations() {
//   const client = await pool.connect();

//   try {
//     console.log('Running database migrations...');

//     const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
//     await client.query(schema);

//     console.log('Migrations completed successfully!');
//     process.exit(0);
//   } catch (error) {
//     console.error('Migration failed:', error);
//     process.exit(1);
//   } finally {
//     client.release();
//     await pool.end();
//   }
// }

// runMigrations();

export {};