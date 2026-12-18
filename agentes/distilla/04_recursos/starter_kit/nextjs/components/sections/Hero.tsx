import { DotField } from '@/components/ui/DotField';

/* ---- DADOS (troque os textos aqui) ---- */
type HeroData = {
  eyebrow: string;
  title: string;
  lead: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
};

const hero: HeroData = {
  eyebrow: 'Template de landing page',
  title: 'A promessa principal da sua página, em uma frase clara',
  lead: 'Um parágrafo curto explicando para quem é, o que muda para o cliente e o que fazer agora. Este texto está no HTML do servidor: aparece mesmo sem JavaScript.',
  primary: { label: 'Falar com a equipe', href: '#contato' },
  secondary: { label: 'Ver como funciona', href: '#como-funciona' },
};

/**
 * Hero: Server Component. O LCP é o texto (sem Reveal, sem esperar JS).
 * O DotField (client) é decorativo e carrega sob demanda.
 */
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <DotField />
      <div className="container hero__content stack">
        <p className="eyebrow">{hero.eyebrow}</p>
        <h1 id="hero-title">{hero.title}</h1>
        <p className="lead">{hero.lead}</p>
        <div className="cta-row">
          <a className="btn" href={hero.primary.href}>
            {hero.primary.label}
          </a>
          <a className="btn btn--ghost" href={hero.secondary.href}>
            {hero.secondary.label}
          </a>
        </div>
      </div>
    </section>
  );
}
