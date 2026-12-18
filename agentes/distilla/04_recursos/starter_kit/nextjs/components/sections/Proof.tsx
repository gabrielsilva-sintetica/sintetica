import { Reveal } from '@/components/ui/Reveal';

/* ---- DADOS: prova rápida (números/logos). Troque por dados reais e verificáveis. ---- */
type Stat = { value: string; label: string };

const stats: Stat[] = [
  { value: '00+', label: 'Projetos entregues (exemplo)' },
  { value: '00%', label: 'Clientes que voltam (exemplo)' },
  { value: '0 dias', label: 'Prazo médio de entrega (exemplo)' },
];

export function Proof() {
  return (
    <section className="section section--tight" aria-label="Resultados em números">
      <div className="container">
        <ul className="stats grid-auto" style={{ ['--min' as string]: '12rem' }}>
          {stats.map((s, i) => (
            <Reveal as="li" key={s.label} delay={i} className="stat">
              <strong className="stat__value">{s.value}</strong>
              <span className="stat__label">{s.label}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
