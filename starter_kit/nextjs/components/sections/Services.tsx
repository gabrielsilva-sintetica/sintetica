import { Reveal } from '@/components/ui/Reveal';

/* ---- DADOS ---- */
type Service = { title: string; text: string };

const heading = { title: 'O que fazemos', intro: 'Três blocos de exemplo. Troque títulos e textos; o grid se ajusta sozinho.' };

const services: Service[] = [
  { title: 'Serviço um', text: 'Descrição curta do benefício para o cliente, em linguagem simples e direta.' },
  { title: 'Serviço dois', text: 'Descrição curta do benefício para o cliente, em linguagem simples e direta.' },
  { title: 'Serviço três', text: 'Descrição curta do benefício para o cliente, em linguagem simples e direta.' },
];

export function Services() {
  return (
    <section id="servicos" className="section" aria-labelledby="servicos-title">
      <div className="container stack">
        <Reveal className="section__head">
          <h2 id="servicos-title">{heading.title}</h2>
          <p className="lead">{heading.intro}</p>
        </Reveal>
        <ul className="grid-auto">
          {services.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i} className="card-wrap">
              <article className="card">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
