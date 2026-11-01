import type { AtalhoDoGuia } from '../types';

// Atalhos que existem de verdade (AppShell, galáxia, mapa do Spider, HUD de ambientes).
export const ATALHOS: AtalhoDoGuia[] = [
  { teclas: 'Ctrl/⌘ + K', faz: 'Abre a paleta de comandos e atalhos', onde: 'Qualquer tela' },
  { teclas: '?', faz: 'Abre a paleta (ajuda rápida)', onde: 'Qualquer tela, fora de campo de texto' },
  { teclas: 'g depois i / c / t / p / a / e / o / w / m / x / u / v / l / r / f / h', faz: 'Vai para Galáxia, Comando, Chat, Projetos, Agentes, Execuções, VMs, Workers, Continuidade, Conexões, Custos, Vega, Carteira, CRM, Tarefas e Guia', onde: 'Qualquer tela, fora de campo de texto' },
  { teclas: 'Alt + 1 / 2 / 3', faz: 'Viaja para a Galáxia, o mapa do Spider ou o Universo', onde: 'Ambientes criativos' },
  { teclas: 'Alt + H', faz: 'Abre e recolhe a bússola de ambientes', onde: 'Ambientes criativos' },
  { teclas: '+ / −', faz: 'Zoom', onde: 'Galáxia e mapa do Spider' },
  { teclas: '0', faz: 'Visão inicial (ver tudo)', onde: 'Galáxia e mapa do Spider' },
  { teclas: 'F', faz: 'Tela cheia', onde: 'Galáxia' },
  { teclas: 'Setas', faz: 'Move a câmera', onde: 'Galáxia e mapa do Spider' },
  { teclas: 'Esc', faz: 'Sai do foco', onde: 'Galáxia, mapa do Spider e carta comercial' },
  { teclas: '/', faz: 'Foca a busca', onde: 'Guia' },
];
