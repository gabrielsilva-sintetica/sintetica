import { Reveal } from '@/components/ui/Reveal';

/* ---- DADOS: respostas ficam no DOM (<details> nativo, funciona sem JS e é lido por buscadores) ---- */
type Qa = { q: string; a: string };

const faq: Qa[] = [
  { q: 'Quanto tempo leva?', a: 'Resposta objetiva com prazo e o que influencia esse prazo.' },
  { q: 'Como funciona o preço?', a: 'Explique o modelo de cobrança e o que está incluso.' },
  { q: 'Posso cancelar?', a: 'Diga as condições com clareza, sem letras miúdas.' },
];

export function Faq() {
  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className="container stack">
        <Reveal>
          <h2 id="faq-title">Perguntas frequentes</h2>
        </Reveal>
        <div className="faq">
          {faq.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
