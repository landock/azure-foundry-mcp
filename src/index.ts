import { start } from './server.js';
import { logger } from './utils/logger.js';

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
