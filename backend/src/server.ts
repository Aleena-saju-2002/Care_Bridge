import { config } from './config/env';
import connectDB from './config/db';
import redisClient from './config/redis';
import { container } from './container';
import createApp from './app';
import logger from './utils/logger';

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    await redisClient.connect();
    createApp(container).listen(config.port, () => logger.info(`Server running on port ${config.port}`));
  } catch (error) {
    logger.error('Server startup failed', { error });
    process.exit(1);
  }
};

void startServer();