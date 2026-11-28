const { validateEnv, env } = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/database');

async function start() {
  try {
    validateEnv();
    await connectDatabase();

    const app = require('./app');

    const server = app.listen(env.port, () => {
      console.log(`Sweety API listening on http://localhost:${env.port}`);
      console.log(`Environment: ${env.nodeEnv}`);
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
