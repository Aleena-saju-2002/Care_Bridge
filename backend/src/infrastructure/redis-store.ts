import { createClient } from 'redis';
import { IKeyValueStore } from '../interfaces/ports';

export default class RedisKeyValueStore implements IKeyValueStore {
  constructor(private readonly client: ReturnType<typeof createClient>) {}

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, { EX: ttlSeconds });
  }
  get(key: string): Promise<string | null> {
    return this.client.get(key);
  }
  async del(key: string): Promise<void> {
    await this.client.del(key);
  }
}