import { IKeyValueStore } from '../interfaces/ports';

// Use this in unit tests, so tests do not need Redis.
export default class InMemoryKeyValueStore implements IKeyValueStore {
  private readonly data = new Map<string, { value: string; expiresAt: number }>();

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    this.data.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }
  async get(key: string): Promise<string | null> {
    const entry = this.data.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.data.delete(key);
      return null;
    }
    return entry.value;
  }
  async del(key: string): Promise<void> {
    this.data.delete(key);
  }
}