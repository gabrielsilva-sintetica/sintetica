import type { Novidade } from '../types';

// O que há de novo, mais recente primeiro. Acrescente uma linha a cada versão que o usuário percebe.
export const NOVIDADES: Novidade[] = [
  { data: '2026-11-03', titulo: 'Contas: adicionar conta pelo Atlas', texto: 'Seção para os sócios com todas as contas por tipo, vagas aguardando login e o assistente que guarda a credencial no cofre, testa de verdade e registra pelo Atlas. Conta de API da HermesAI pronta para a chave.', href: '/contas' },
  { data: '2026-11-01', titulo: 'Guia do painel', texto: 'Esta tela: o painel explicado do começo ao fim, com busca, índice e tour de cada tela.', href: '/guia' },
  { data: '2026-11-01', titulo: 'Galáxia viva: seções, agentes agindo e aranhas', texto: 'Cada planeta mostra as seções reais do projeto; quem trabalha vai até a seção e vai embora quando acaba; as aranhas do Spider descem pelo fio da estação até o caso.', href: '/' },
  { data: '2026-10-31', titulo: 'Créditos da API', texto: 'Tela para os sócios com gasto, saldo estimado, recargas registradas e avisos.', href: '/creditos' },
  { data: '2026-10-31', titulo: 'Menu do usuário no topo', texto: 'Foto, nome, "Trocar de usuário" e "Sair".' },
  { data: '2026-10-31', titulo: 'Universo e portais', texto: 'Galáxia e mapa do Spider num mundo só, com travessia por portais reais.', href: '/universo' },
  { data: '2026-10-31', titulo: 'Trilha por área e vozes de bordo', texto: 'A música muda conforme a área do painel e uma voz de comandante anuncia a chegada.' },
  { data: '2026-10-31', titulo: 'Apps de Windows e Android', texto: 'Instaladores com atualização automática e botão de download no painel.' },
  { data: '2026-10-30', titulo: 'Central de Comando, Edwin e Spider', texto: 'Hierarquia, eficiência e tarefas recorrentes; gravador de bordo; mapa ao vivo do Spider.', href: '/comando' },
];
