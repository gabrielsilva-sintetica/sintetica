import { nav, site } from '@/lib/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer__inner">
        <p>
          © {new Date().getFullYear()} {site.legalName}
        </p>
        <nav aria-label="Rodapé">
          <ul className="footer__links">
            {nav.map((i) => (
              <li key={i.href}>
                <a href={`/${i.href}`}>{i.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
