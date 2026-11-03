import type { TopicoDoGuia } from '../types';

export const PLAT_DISTILLA: TopicoDoGuia = {
  id: 'plat-distilla',
  grupo: 'plataforma',
  titulo: 'A Distilla',
  resumo: 'O subagente de front-end: repensa, reconstrói e pinta interfaces com polimento.',
  href: '/vps',
  itens: [
    { titulo: 'O que é', texto: 'Um agente com o repositório de conhecimento de front-end fundido em agentes/distilla (receitas, snippets, mapa de design). Usa Sonnet alto, passa por polimento e é chamado pelo Diretor em várias frentes.' },
    { titulo: 'No chat', texto: 'Aparece como cartão do subagente, com a máscara do Vega.' },
    { titulo: 'Gerenciada', texto: 'Também roda como agente gerenciado da Claude Platform: no seletor Quem responde, ou chamada pelo VEGA gerenciado. Edita no repositório, publica e confere pela VPS.' },
    { titulo: 'Na galáxia', texto: 'Quando age num projeto (por exemplo, o Admin do IOCUS), aparece na seção trabalhando e vai embora quando acaba.' },
    { titulo: 'Método', texto: 'O que funciona vira receita em agentes/distilla/04_receitas_e_snippets.md.' },
  ],
  fonte: 'docs/memorias/2026-10-30--claude-code--distilla.md',
};

export const PLAT_EDWIN: TopicoDoGuia = {
  id: 'plat-edwin',
  grupo: 'plataforma',
  titulo: 'O Edwin',
  resumo: 'O gravador de bordo: da fala solta à ação.',
  href: '/edwin',
  itens: [
    { titulo: 'Caminho de um pedido', texto: 'Gravação (partes de 20 s, até 1 hora), texto ou anexos → cápsula sobe ao Diretor → Workers transcrevem → resumo e blocos de ação → você escolhe e inicia.' },
    { titulo: 'Onde usar', texto: 'Na página /edwin, no botão flutuante em qualquer tela e nos atalhos "Gravar com o Edwin" do cliente, do negócio do CRM e do Chat.' },
    { titulo: 'Identidade', texto: 'Robozinho-gravador de cobre e latão: olhos são carretes de fita, a boca é um equalizador, a antena tem o LED de REC.' },
  ],
  fonte: 'apps/painel/features/edwin/README.md e docs/integracoes/edwin.md',
};
