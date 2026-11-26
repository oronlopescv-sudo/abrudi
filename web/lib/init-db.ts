import { initDatabase } from './db-init';

let initialized = false;

export async function ensureDatabase() {
  if (!initialized) {
    try {
      await initDatabase();
      initialized = true;
    } catch (error) {
      console.error('Failed to initialize database:', error);
      initialized = true; // Prevent retry loop
    }
  }
}
