'use client';

// O tour sobre a tela real: o Guia leva à tela com `?guia=<id da tela>` e este cartão (montado no layout do painel)
// mostra os passos por cima dela. Fechar tira o parâmetro da URL.
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { telaDoGuia } from './dados';
import s from './guia.module.css';

export function TourNaTela() {
  const pathname = usePathname();
  const [id, setId] = useState<string | null>(null);
  const [passo, setPasso] = useState(0);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('guia');
    setId(p && telaDoGuia(p) ? p : null);
    setPasso(0);
  }, [pathname]);

  const tela = id ? telaDoGuia(id) : undefined;
  if (!tela) return null;

  const total = tela.passos.length;
  const atual = tela.passos[Math.min(passo, total - 1)];

  const fechar = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('guia');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    setId(null);
  };

  return (
    <aside className={s.tour} role="dialog" aria-label="Tour do guia" aria-live="polite">
      <header className={s.tourTopo}>
        <span className={s.tourEtapa}>Guia · passo {passo + 1} de {total}</span>
        <button type="button" className={s.tourFechar} onClick={fechar} aria-label="Fechar o tour">
          <X size={16} aria-hidden="true" />
        </button>
      </header>
      <strong className={s.tourTitulo}>{atual.titulo}</strong>
      <p className={s.tourTexto}>{atual.texto}</p>
      <footer className={s.tourRodape}>
        <button type="button" className={s.tourBotao} onClick={() => setPasso((p) => Math.max(0, p - 1))} disabled={passo === 0}>
          <ChevronLeft size={14} aria-hidden="true" /> Voltar
        </button>
        {passo < total - 1 ? (
          <button type="button" className={s.tourBotao} onClick={() => setPasso((p) => Math.min(total - 1, p + 1))}>
            Próximo <ChevronRight size={14} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className={s.tourBotao} onClick={fechar}>Concluir</button>
        )}
        <Link href={`/guia#tela-${tela.id}`} className={s.tourLink}>Voltar ao Guia</Link>
      </footer>
    </aside>
  );
}
