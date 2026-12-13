import 'reflect-metadata'; // must be the FIRST import: tsyringe decorators need it
import { container } from 'tsyringe';
import { config } from './config/env';
import connectDB from './config/db';
import redisClient from './config/redis';
import { registerDependencies, resolveAppDependencies } from './di/container';
import { TOKENS } from './di/tokens';
import { ILogger } from './interfaces/ports';
import createApp from './app';

const startServer = async (): Promise<void> => {
  registerDependencies(container); // 1. tell tsyringe which class goes with each interface
  const logger = container.resolve<ILogger>(TOKENS.Logger);
  try {
    await connectDB();
    await redisClient.connect();
    const app = createApp(resolveAppDependencies(container)); // 2. tsyringe builds everything
    app.listen(config.port, () => logger.info(`Server running on port ${config.port}`));
  } catch (error) {
    logger.error('Server startup failed', { error });
    process.exit(1);
  }
};

void startServer();