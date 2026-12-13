import { injectable } from 'tsyringe';
import { Resolver } from 'dns/promises';
import { CheckResult, PublicHospitalData } from '../../interfaces/verification.interface';
import BaseVerificationCheck from './base.check';

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.in', 'yahoo.co.in', 'outlook.com',
  'hotmail.com', 'live.com', 'rediffmail.com', 'icloud.com', 'protonmail.com', 'proton.me', 'zoho.com',
]);

const hostOf = (website?: string): string => {
  if (!website) return '';
  try {
    return new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

// Checks: can the email domain receive mail, and is it the hospital's own domain?
@injectable()
export default class EmailDomainCheck extends BaseVerificationCheck {
  readonly key = 'email' as const;
  readonly label = 'Email domain';

  private readonly _resolver = new Resolver({ timeout: 4000, tries: 2 });

  protected async check(data: PublicHospitalData): Promise<CheckResult> {
    const domain = data.email.split('@')[1]?.toLowerCase() ?? '';
    if (!domain) return this.result('fail', data.email, '—', 'Email has no domain.');

    if (FREE_EMAIL_DOMAINS.has(domain)) {
      return this.result('warning', domain, 'Free email provider', 'Not an official hospital email address.');
    }

    const mx = await this._resolver.resolveMx(domain).catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') return [];
      throw error; // DNS timeout -> "error", not the hospital's fault
    });
    if (!mx.length) return this.result('fail', domain, 'No mail server', 'This domain cannot receive email.');

    const site = hostOf(data.website);
    if (site && (domain === site || domain.endsWith(`.${site}`) || site.endsWith(`.${domain}`))) {
      return this.result('pass', domain, `Mail server found, same as website`, 'Official domain, same as the website.');
    }
    return this.result('pass', domain, 'Mail server found', site ? 'Real domain, but different from the website.' : 'Real email domain.');
  }
}