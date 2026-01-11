import { start } from './server.js';
import { logger } from './utils/logger.js';

// Global error handlers for unhandled rejections and exceptions
process.on('unhandledRejection', (reason: unknown) => {
  logger.fatal(
    {
      error: reason instanceof Error ? reason.message : String(reason),
      stack: reason instanceof Error ? reason.stack : undefined,
    },
    'Unhandled Promise Rejection – shutting down',
  );
  process.exit(1);
});

process.on('uncaughtException', (err: Error) => {
  logger.fatal({ error: err.message, stack: err.stack }, 'Uncaught Exception – shutting down');
  process.exit(1);
});

(async () => {
  try {
    await start();
  } catch (err) {
    logger.fatal(
      {
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      },
      'Fatal error while starting MCP server',
    );
    process.exit(1);
  }
})();
