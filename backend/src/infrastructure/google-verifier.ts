import { OAuth2Client } from 'google-auth-library';
import { IGoogleVerifier } from '../interfaces/ports';

export default class GoogleTokenVerifier implements IGoogleVerifier {
  private readonly _client: OAuth2Client;

  constructor(private readonly _clientId: string) {
    this._client = new OAuth2Client(_clientId);
  }

  async verify(idToken: string): Promise<{ email: string; name: string }> {
    const ticket = await this._client.verifyIdToken({ idToken, audience: this._clientId });
    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) throw new Error('Google email not verified');
    return { email: payload.email, name: payload.name ?? payload.email };
  }
}