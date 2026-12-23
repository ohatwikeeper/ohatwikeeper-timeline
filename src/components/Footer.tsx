function addUtm(url: string): string {
  if (!url || url.includes('utm_source=')) return url;
  return url + (url.includes('?') ? '&' : '?') + 'utm_source=ohatwikeeper.com';
}

const LINKS = [
  { href: 'https://ohatwikeeper.com/dev', label: '開発者について' },
  { href: 'https://ohatwikeeper.com/policy', label: 'プライバシーポリシー' },
  { href: 'https://question.ohatwikeeper.com', label: '質問箱' },
  { href: 'https://status.ohatwikeeper.com', label: 'サービス稼働状況' },
  { href: 'https://discord.ohatwikeeper.com', label: 'お問い合わせ (Discord)' },
];

const LINK_CLASS = 'inline-flex h-8 items-center leading-4 transition-colors hover:text-primary';

// Cloudflare rewrites mailto links in the HTML, which breaks hydration. email_off opts this one out.
const MAIL_LINK = `<!--email_off--><a href="mailto:contact@ohatwikeeper.com" class="${LINK_CLASS}">お問い合わせ (メール)</a><!--/email_off-->`;

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto max-w-3xl px-4 py-6">
        <ul className="flex flex-wrap gap-x-4 text-xs text-secondary">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                {link.label}
              </a>
            </li>
          ))}
          <li dangerouslySetInnerHTML={{ __html: MAIL_LINK }} />
        </ul>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[11px] leading-4 text-tertiary">
            © {new Date().getFullYear()} おはツイKeeper by 狐ノ瀬つづり<br className="sm:hidden" /> all rights reserved.
          </p>
          <a
            href={addUtm('https://x.com/ohatwikeeper')}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X @ohatwikeeper"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-muted hover:text-foreground"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
