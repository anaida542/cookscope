const { initializeDatabase } = require('../services/dbInit');
const { closePool } = require('../services/db');

(async () => {
  try {
    await initializeDatabase();
    console.log('MySQL schema initialized.');
  } catch (error) {
    console.error('MySQL schema init failed:', error.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
})();
