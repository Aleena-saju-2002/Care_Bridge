import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { IKeyValueStore, ISessionManager } from '../interfaces/ports';
import { AuthSettings } from '../interfaces/settings.interface';

const refreshKey = (userId: string) => `refresh:${userId}`;
const endedKey = (userId: string) => `sessions-ended:${userId}`;

/**
 * Session handling on top of Redis.
 * - The refresh token (7 days) is saved in Redis, so deleting it stops new access tokens.
 * - An access token (15 min) cannot be "deleted", so we save WHEN the sessions were ended:
 *   every access token issued before that moment is refused by the auth middleware.
 * The mark only has to live as long as an access token can live (15 min).
 */
@injectable()
export default class SessionService implements ISessionManager {
  constructor(
    @inject(TOKENS.KeyValueStore) private readonly _store: IKeyValueStore,
    @inject(TOKENS.AuthSettings) private readonly _settings: AuthSettings,
  ) {}

  async endAllSessions(userId: string): Promise<void> {
    await this._store.del(refreshKey(userId));
    await this._store.set(endedKey(userId), String(Date.now()), this._settings.accessTokenTtlSeconds);
  }

  // A token issued at or before the moment the sessions were ended is refused
  async isTokenRevoked(userId: string, issuedAtMs: number): Promise<boolean> {
    const endedAt = await this._store.get(endedKey(userId));
    return endedAt !== null && issuedAtMs <= Number(endedAt);
  }
}