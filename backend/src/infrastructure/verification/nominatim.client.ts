import { IPlaceSearch, PlaceResult } from '../../interfaces/verification.interface';
import { getJson } from './safe-http';

interface NominatimItem {
  name?: string;
  display_name: string;
  address?: Record<string, string>;
}

const MIN_GAP_MS = 1100;                     // policy: max 1 request per second for the WHOLE app
const CACHE_MS = 24 * 60 * 60 * 1000;        // policy: cache results (we keep them 1 day)

/**
 * Small client for nominatim.openstreetmap.org that follows its usage policy:
 * https://operations.osmfoundation.org/policies/nominatim/
 *  1. at most 1 request per second (all calls wait in one queue)
 *  2. a custom User-Agent that names our app and a contact
 *  3. results are cached, and the admin page shows "© OpenStreetMap contributors"
 * It is used only once per hospital registration / re-run, never for bulk searches.
 */
export default class NominatimClient implements IPlaceSearch {
  private _queue: Promise<unknown> = Promise.resolve();
  private _lastCall = 0;
  // the promise is cached, so the same search running twice at once calls the API only once
  private readonly _cache = new Map<string, { at: number; data: Promise<PlaceResult[]> }>();

    constructor(
    private readonly _baseUrl: string, // NOMINATIM_API_URL in .env
    private readonly _userAgent: string,
  ) {}

  search(query: string): Promise<PlaceResult[]> {
    const key = query.toLowerCase();
    const cached = this._cache.get(key);
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;

    const data = this.fetchPlaces(query);
    this._cache.set(key, { at: Date.now(), data });
    data.catch(() => this._cache.delete(key)); // do not keep a failed answer
    return data;
  }

  private async fetchPlaces(query: string): Promise<PlaceResult[]> {
    // Every request waits for the one before it, then keeps a 1.1 s gap
    const task = this._queue.then(async () => {
      const wait = this._lastCall + MIN_GAP_MS - Date.now();
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      this._lastCall = Date.now();

            const url = new URL(this._baseUrl);
      url.search = new URLSearchParams({
        q: query, countrycodes: 'in', format: 'jsonv2', addressdetails: '1', limit: '5',
      }).toString();
      return getJson<NominatimItem[]>(url.toString(), { 'User-Agent': this._userAgent });
    });
    this._queue = task.catch(() => undefined); // a failed call must not block the queue

    const items = (await task) ?? [];
    return items.map((item) => ({
      name: item.name || item.display_name.split(',')[0],
      displayName: item.display_name,
      postcode: item.address?.postcode ?? '',
      district: item.address?.state_district ?? item.address?.county ?? item.address?.city ?? '',
      state: item.address?.state ?? '',
    }));
  }
}