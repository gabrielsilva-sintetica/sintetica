// Junta os arquivos de dados de `conteudo/` e oferece a busca. Para atualizar o guia, mexa só nos arquivos de dados.
import { NAV_SECTIONS, type NavSectionId } from '@painel/ui';
import type { TelaDoGuia, TopicoDoGuia } from './types';
import { ATALHOS } from './conteudo/atalhos';
import { EM_CONSTRUCAO } from './conteudo/em-construcao';
import { NOVIDADES } from './conteudo/novidades';
import { PLAT_CENTRAL } from './conteudo/plataforma-central-de-comando';
import { PLAT_CLIENTES_CRM, PLAT_PROPOSTAS, PLAT_WHATSAPP } from './conteudo/plataforma-clientes-e-comercial';
import { PLAT_COFRE, PLAT_APPS, PLAT_CUSTOS } from './conteudo/plataforma-cofre-custos-e-apps';
import { PLAT_DISTILLA, PLAT_EDWIN } from './conteudo/plataforma-distilla-e-edwin';
import { PLAT_FILA_VPS } from './conteudo/plataforma-fila-da-vps';
import { PLAT_FROTA } from './conteudo/plataforma-frota-a2a';
import { PLAT_SPIDER } from './conteudo/plataforma-spider';
import { PLAT_VEGA } from './conteudo/plataforma-vega';
import { TELAS_PAINEL } from './conteudo/telas-painel';
import { TELAS_TRABALHO_E_OPERACAO } from './conteudo/telas-trabalho-e-operacao';
import { TELAS_VEGA_E_CLIENTES } from './conteudo/telas-vega-e-clientes';
import { VIZ_CARTA_COMERCIAL } from './conteudo/visualizacao-carta-comercial';
import { VIZ_GALAXIA } from './conteudo/visualizacao-galaxia';
import { VIZ_SPIDER } from './conteudo/visualizacao-spider';
import { VIZ_TRANSICOES_E_TRILHA } from './conteudo/visualizacao-transicoes-e-trilha';
import { VIZ_UNIVERSO } from './conteudo/visualizacao-universo';

export { ATALHOS, EM_CONSTRUCAO, NOVIDADES };

export const TELAS: TelaDoGuia[] = [...TELAS_PAINEL, ...TELAS_VEGA_E_CLIENTES, ...TELAS_TRABALHO_E_OPERACAO];

export const VISUALIZACOES: TopicoDoGuia[] = [VIZ_GALAXIA, VIZ_SPIDER, VIZ_UNIVERSO, VIZ_CARTA_COMERCIAL, VIZ_TRANSICOES_E_TRILHA];

export const PLATAFORMA: TopicoDoGuia[] = [
  PLAT_VEGA,
  PLAT_FROTA,
  PLAT_FILA_VPS,
  PLAT_SPIDER,
  PLAT_DISTILLA,
  PLAT_EDWIN,
  PLAT_CENTRAL,
  PLAT_CLIENTES_CRM,
  PLAT_WHATSAPP,
  PLAT_PROPOSTAS,
  PLAT_COFRE,
  PLAT_CUSTOS,
  PLAT_APPS,
];

export function telaDoGuia(id: string): TelaDoGuia | undefined {
  return TELAS.find((t) => t.id === id);
}

/** As telas de uma seção do menu, na ordem do menu (`NAV_ITEMS`). */
export function secoesDoTour(itensDoMenu: { id: string; section: NavSectionId; label: string; href: string }[]) {
  return NAV_SECTIONS.map((sec) => ({
    sec,
    telas: itensDoMenu
      .filter((i) => i.section === sec.id)
      .map((i) => ({ item: i, tela: telaDoGuia(i.id) }))
      .filter((x): x is { item: (typeof itensDoMenu)[number]; tela: TelaDoGuia } => !!x.tela),
  }));
}

/** Sem acento e em minúsculas, para a busca achar "galaxia" em "Galáxia". */
export function normalizar(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function textoDaTela(t: TelaDoGuia, rotulo: string): string {
  return normalizar([rotulo, t.resumo, t.serve, ...t.mostra, ...t.faz, ...(t.atalhos ?? []), ...t.passos.flatMap((p) => [p.titulo, p.texto])].join(' '));
}

export function textoDoTopico(t: TopicoDoGuia): string {
  return normalizar([t.titulo, t.resumo, ...t.itens.flatMap((i) => [i.titulo, i.texto]), ...(t.passos ?? []).flatMap((p) => [p.titulo, p.texto])].join(' '));
}

/** Todos os termos da busca (separados por espaço) precisam aparecer no texto. */
export function casa(texto: string, busca: string): boolean {
  const termos = normalizar(busca).split(/\s+/).filter(Boolean);
  const alvo = normalizar(texto);
  return termos.every((t) => alvo.includes(t));
}
