import type { TopicoDoGuia } from '../types';

export const PLAT_SPIDER: TopicoDoGuia = {
  id: 'plat-spider',
  grupo: 'plataforma',
  titulo: 'O Spider',
  resumo: 'O Especialista que audita a estrutura, caça erros e conserta, sem gastar o Vega.',
  href: '/spider',
  itens: [
    { titulo: 'O que ele faz', texto: 'Roda sondas nos serviços, lê os logs dos Diretores, abre casos (o que está preso, errando ou repetido), caça bugs e, no modo de conserto, edita em branch própria com o Claude Code.' },
    { titulo: 'Onde roda', texto: 'Numa aplicação executável 24 horas na VPS (auditor e capacidade unificados). O ciclo roda ali, e o agendador do Fly está desligado.' },
    { titulo: 'Casos', texto: 'Cada caso nasce da varredura de saúde, por código, antes de qualquer IA; só o que precisa de leitura vai à fila da VPS. Os casos aparecem na página do Spider e como aranhas no mapa e na galáxia.' },
    { titulo: 'Treinamento', texto: 'O que funcionou vira método: fica em agentes/spider/TREINAMENTO.md e na Distilla.' },
  ],
  fonte: 'docs/memorias/2026-10-31--claude-code--spider-unificado-e-capacidade.md, SPV-spider-vps--MD_EXECUCAO.md',
};
