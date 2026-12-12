import { config } from 'dotenv';

// Load test settings before any application code reads process.env.
config({ path: '.env.test', override: true, quiet: true });
