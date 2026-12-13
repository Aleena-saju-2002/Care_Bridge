import redisClient from '../config/redis';
import { IKeyValueStore } from '../interfaces/ports';

// Use the exact type of the client created in config/redis.ts
// (ReturnType<typeof createClient> does not match it in redis v5+).
type RedisClient = typeof redisClient;

export default class RedisKeyValueStore implements IKeyValueStore {
  constructor(private readonly _client: RedisClient) {}

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this._client.set(key, value, { EX: ttlSeconds });
  }
  get(key: string): Promise<string | null> {
    return this._client.get(key);
  }
  async del(key: string): Promise<void> {
    await this._client.del(key);
  }
}