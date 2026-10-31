'use client';

// Radar do CRM (C2i): o que pede ação agora, em quatro faixas (próximo passo vencido, parado há 14 dias ou mais, sem
// quem decide, tarefa vencida). Cada empresa abre a gaveta; cada faixa tem a ação do Vega que resolve: a rotina
// crm-follow-up rascunha os follow-ups, e "Mapear quem decide" abre uma conversa do Vega por negócio. Nada é enviado
// a ninguém: o Vega só rascunha.

import React, { useEffect, useRef, useState } from 'react';
import { Button, useToast } from '@painel/ui';
import { CheckCircle2, Radar } from 'lucide-react';
import { IconeDaAcao, IconeDaFaixaDoRadar } from './pecas/Icones';
import { MarcaDoCliente } from './pecas/MarcaDoCliente';
import { type FaixaDoRadar, diasDeAtraso, diasParado, radarDoCrm, rodarRotina, vegaPesquisarNegocio } from './api';
import type { NegocioDoCrm } from './types';
import { mensagemDeErro } from '../../lib/http';
import { pedirSom } from '../../lib/sons';
import styles from './clientes.module.css';

const FAIXAS: {
  id: FaixaDoRadar;
  titulo: string;
  texto: string;
  icone: React.ReactNode;
  detalhe: (d: NegocioDoCrm) => string;
}[] = [
  {
    id: 'vencidos',
    titulo: 'Próximo passo vencido',
    texto: 'O prazo passou e o passo não andou.',
    icone: <IconeDaFaixaDoRadar faixa="vencidos" tamanho={28} />,
    detalhe: (d) => `${diasDeAtraso(d) ?? 0} d de atraso`,
  },
  {
    id: 'parados',
    titulo: 'Parados há 14 dias',
    texto: 'Nenhuma atividade no cliente desde então.',
    icone: <IconeDaFaixaDoRadar faixa="parados" tamanho={28} />,
    detalhe: (d) => `parado há ${diasParado(d)} d`,
  },
  {
    id: 'tarefas',
    titulo: 'Tarefas vencidas',
    texto: 'Tarefas comerciais com o prazo no passado.',
    icone: <IconeDaFaixaDoRadar faixa="tarefas" tamanho={28} />,
    detalhe: (d) => `${d.overdue_tasks} ${d.overdue_tasks === 1 ? 'vencida' : 'vencidas'}`,
  },
  {
    id: 'sem_decisor',
    titulo: 'Sem quem decide',
    texto: 'Ninguém confirmado para dizer sim.',
    icone: <IconeDaFaixaDoRadar faixa="sem_decisor" tamanho={28} />,
    detalhe: (d) => d.title,
  },
];

export function RadarDoCrm({ deals, aoAbrir }: { deals: NegocioDoCrm[]; aoAbrir: (id: string) => void }) {
  const toast = useToast();
  const radar = radarDoCrm(deals);
  const total = new Set(Object.values(radar).flat().map((d) => d.id)).size;
  const [rodando, setRodando] = useState<FaixaDoRadar | null>(null);
  const anterior = useRef<number | null>(null);

  // O radar avisa com som quando aparece negócio novo pedindo ação (atualização ao vivo), não a cada visita.
  useEffect(() => {
    if (anterior.current !== null && total > anterior.current) pedirSom('radar');
    anterior.current = total;
  }, [total]);

  async function agir(faixa: FaixaDoRadar) {
    setRodando(faixa);
    try {
      if (faixa === 'sem_decisor') {
        for (const d of radar.sem_decisor) await vegaPesquisarNegocio(d.id, 'decisor');
        toast.toast({
          variant: 'ok',
          title: `O Vega está mapeando quem decide (${radar.sem_decisor.length})`,
          description: 'Uma conversa "Vega: quem decide <empresa>" por negócio, no Chat. Ele grava o nome e o cargo aqui.',
        });
      } else {
        await rodarRotina('crm-follow-up');
        toast.toast({
          variant: 'ok',
          title: 'O Vega está rascunhando os follow-ups',
          description: 'A rotina "CRM, follow-up dos parados" abriu no Chat: rascunho, tarefa para hoje e próximo passo em cada negócio. Ele não envia nada.',
        });
      }
      pedirSom('acaoVega');
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'O Vega não começou', description: mensagemDeErro(err) });
    } finally {
      setRodando(null);
    }
  }

  return (
    <section className={styles.radar} aria-labelledby="radar-do-crm">
      <header className={styles.radarCabeca}>
        <span className={`${styles.radarVarredura} ${total > 0 ? styles.radarVarreduraAlerta : ''}`} aria-hidden="true">
          <Radar size={18} />
        </span>
        <h2 id="radar-do-crm" className={styles.painelTitulo}>
          Radar do CRM
        </h2>
        <span className={styles.painelNota}>
          {total > 0 ? `${total} ${total === 1 ? 'negócio pede' : 'negócios pedem'} ação agora` : 'esteira em dia'}
        </span>
      </header>
      <div className={styles.radarGrade}>
        {FAIXAS.map((f, i) => {
          const itens = radar[f.id];
          return (
            <article
              key={f.id}
              className={`${styles.radarCartao} ${itens.length ? styles.radarCartaoAlerta : ''}`}
              style={{ ['--i' as string]: i }}
            >
              <div className={styles.radarTopo}>
                <span className={styles.radarIcone}>{f.icone}</span>
                <span className={styles.radarNumero}>{itens.length}</span>
              </div>
              <h3 className={styles.radarTitulo}>{f.titulo}</h3>
              <p className={styles.radarTexto}>{f.texto}</p>
              {itens.length === 0 ? (
                <p className={styles.radarEmDia}>
                  <CheckCircle2 size={13} aria-hidden="true" /> em dia
                </p>
              ) : (
                <>
                  <ul className={styles.radarLista}>
                    {itens.slice(0, 4).map((d) => (
                      <li key={d.id}>
                        <button type="button" className={styles.radarItem} onClick={() => aoAbrir(d.id)}>
                          <MarcaDoCliente slug={d.client.slug} nome={d.client.name} tamanho={22} />
                          <span className={styles.radarItemNome}>{d.client.name}</span>
                          <span className={styles.radarItemDetalhe}>{f.detalhe(d)}</span>
                        </button>
                      </li>
                    ))}
                    {itens.length > 4 ? <li className={styles.painelNota}>e mais {itens.length - 4}</li> : null}
                  </ul>
                  <Button
                    size="sm"
                    variant="secondary"
                    className={styles.radarAcao}
                    icon={<IconeDaAcao acao={f.id === 'sem_decisor' ? 'decisor' : 'follow_up'} tamanho={16} />}
                    loading={rodando === f.id}
                    onClick={() => void agir(f.id)}
                  >
                    {f.id === 'sem_decisor' ? 'Mapear quem decide' : 'Rascunhar follow-ups'}
                  </Button>
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
