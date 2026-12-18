import { StickyScene } from '@/components/ui/StickyScene';
import { Reveal } from '@/components/ui/Reveal';

/* ---- DADOS ---- */
type Step = { title: string; text: string };

const heading = { title: 'Como funciona', intro: 'Três passos. A cena abaixo "gruda" na tela e anima com o scroll (CSS puro quando suportado).' };

const steps: Step[] = [
  { title: '1. Conversa', text: 'Entendemos o objetivo e o público.' },
  { title: '2. Construção', text: 'Desenhamos e entregamos em ciclos curtos.' },
  { title: '3. Resultado', text: 'Medimos e ajustamos com você.' },
];

export function Process() {
  return (
    <section id="como-funciona" className="section" aria-labelledby="como-title">
      <div className="container stack">
        <Reveal className="section__head">
          <h2 id="como-title">{heading.title}</h2>
          <p className="lead">{heading.intro}</p>
        </Reveal>
      </div>

      {/* Cena pinada: pai alto + filho sticky. Estado final visível por padrão (sem JS/sem suporte). */}
      <StickyScene label="Diagrama: duas ideias se combinam em um resultado">
        <svg className="pin__art" viewBox="0 0 900 400" role="img" aria-label="Dois círculos que se sobrepõem">
          <circle className="pin-draw" cx="340" cy="200" r="150" pathLength={1} />
          <circle className="pin-draw" cx="560" cy="200" r="150" pathLength={1} />
        </svg>
        <p className="pin__label pin-fade">Resultado</p>
      </StickyScene>

      <div className="container">
        <ol className="grid-auto steps">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i} className="card">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
