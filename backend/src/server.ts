import { app, connectDB } from './app.js';
import { logger } from './config/logger.js';
import { startTrashCleanup } from './jobs/trashCleanup.job.js';
import { disconnectDB } from './config/db.js';
import { UnsafeDatabaseRoleError } from './config/databaseRole.js';
import { env } from './config/env.js';
import { EmailTransportVerificationError, verifyEmailTransport } from './services/email.service.js';

const PORT = env.PORT;

async function startServer(): Promise<void> {
  try {
    if (env.NODE_ENV === 'production') await verifyEmailTransport();
    await connectDB();
    const stopCleanup = startTrashCleanup();

    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT} (${env.NODE_ENV})`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
      console.log(`📍 Readiness check: http://localhost:${PORT}/ready`);
    });

    const shutdown = async (signal: string): Promise<void> => {
      console.log(`\n📴 ${signal} received, shutting down gracefully...`);
      server.close(async () => {
        console.log('✅ HTTP server closed');
        await stopCleanup();
        await disconnectDB();
        console.log('✅ Database disconnected');
        process.exit(0);
      });

      setTimeout(() => {
        console.error('❌ Forced shutdown after 10s');
        process.exit(1);
      }, 10_000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    const knownConfigError = error instanceof UnsafeDatabaseRoleError || error instanceof EmailTransportVerificationError;
    logger.error(knownConfigError ? error.message : 'Backend startup failed');
    process.exit(1);
  }
}

startServer();