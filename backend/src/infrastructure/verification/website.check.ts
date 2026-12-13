import { injectable } from 'tsyringe';
import { CheckResult, PublicHospitalData } from '../../interfaces/verification.interface';
import { wordCoverage } from '../../utils/text-match';
import BaseVerificationCheck from './base.check';
import { ExternalServiceError, getPublicPage } from './safe-http';

const decode = (text: string) =>
  text.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

// Reads the parts of the page that usually hold the organisation name
const pageNames = (html: string): string => {
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '';
  const metas = [...html.matchAll(/<meta[^>]+(?:property|name)=["'](?:og:site_name|og:title|description)["'][^>]*>/gi)]
    .map((tag) => /content=["']([^"']*)["']/i.exec(tag[0])?.[1] ?? '');
  const heading = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1]?.replace(/<[^>]+>/g, ' ') ?? '';
  return decode([title, ...metas, heading].join(' | '));
};

// Checks: does the website open, and does it show the hospital's name?
@injectable()
export default class WebsiteCheck extends BaseVerificationCheck {
  readonly key = 'website' as const;
  readonly label = 'Website';

  protected async check(data: PublicHospitalData): Promise<CheckResult> {
    if (!data.website) return this.result('skipped', '—', '—', 'No website given.');

    const address = /^https?:\/\//i.test(data.website) ? data.website : `https://${data.website}`;
    try {
      const page = await getPublicPage(address);
      if (page.status >= 400) {
        return this.result('fail', data.website, `Error ${page.status}`, 'Website does not open.');
      }
      const names = pageNames(page.html);
      const shown = names.slice(0, 120) || 'No title';
      const coverage = wordCoverage(data.hospitalName, names);

      if (coverage >= 0.6) return this.result('pass', data.website, shown, 'Website opens and shows the hospital name.');
      if (coverage > 0) return this.result('warning', data.website, shown, 'Website opens, but the name only partly matches.');
      return this.result('warning', data.website, shown, 'Website opens, but the hospital name was not found on it.');
    } catch (error) {
      // a wrong domain or blocked address is the hospital's fault, not a service failure
      if (error instanceof ExternalServiceError || error instanceof TypeError) {
        return this.result('fail', data.website, '—', error.message || 'Website address is not valid.');
      }
      throw error;
    }
  }
}