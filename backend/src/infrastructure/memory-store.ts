import { IKeyValueStore } from '../interfaces/ports';

// Use this in unit tests, so tests do not need Redis.
export default class InMemoryKeyValueStore implements IKeyValueStore {
  private readonly _data = new Map<string, { value: string; expiresAt: number }>();

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    this._data.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }
  async get(key: string): Promise<string | null> {
    const entry = this._data.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this._data.delete(key);
      return null;
    }
    return entry.value;
  }
  async del(key: string): Promise<void> {
    this._data.delete(key);
  }
}