import type { TopicoDoGuia } from '../types';

export const PLAT_COFRE: TopicoDoGuia = {
  id: 'plat-cofre',
  grupo: 'plataforma',
  titulo: 'Cofre de acessos',
  resumo: 'Todo login e senha de ferramenta fica guardado para os bots lerem antes de pedir.',
  itens: [
    { titulo: 'Onde', texto: 'Na tabela de acessos do banco (Vault). Os bots leem com a CLI (a2a acesso ler <nome>); os arquivos do Git só levam nomes de variáveis, nunca valores.' },
    { titulo: 'Senha nova', texto: 'Quem digita a senha é sempre a pessoa, na tela; depois o acesso fica no cofre.' },
  ],
  fonte: 'processo/01_REGRAS_DE_EXECUCAO.md (R5), docs/ambiente/ENV_E_CHAVES.md',
};

export const PLAT_CUSTOS: TopicoDoGuia = {
  id: 'plat-custos',
  grupo: 'plataforma',
  titulo: 'Custos e créditos da API',
  resumo: 'O que custa e como acompanhar.',
  href: '/custos',
  itens: [
    { titulo: 'Custos', texto: 'Mostra uso e custo por modelo, cache e tetos do Vega.' },
    { titulo: 'Teto por pessoa', texto: 'Cada usuário pode ter teto diário e mensal do Vega, ajustável pelo admin na Auditoria.' },
    { titulo: 'Créditos da API', texto: 'Para os sócios com acesso: saldo estimado a partir das recargas registradas (a Anthropic não expõe saldo), avisos e atalho ao Console.' },
    { titulo: 'Compras', texto: 'O painel nunca compra crédito, plano ou faturamento; só mostra o que cada chave cobra.' },
  ],
  fonte: 'apps/painel/features/creditos/Creditos.tsx, docs/memorias/2026-10-30--claude-code--cache-e-modelos-do-vega.md',
};

export const PLAT_APPS: TopicoDoGuia = {
  id: 'plat-apps',
  grupo: 'plataforma',
  titulo: 'Apps de Windows e Android',
  resumo: 'O painel como programa de computador e como aplicativo de celular.',
  itens: [
    { titulo: 'Windows', texto: 'Aplicativo Electron (apps/desktop) com instalador e atualização automática por GitHub Releases. O botão "Baixar para Windows" aparece no painel. O build é feito pela VPS.' },
    { titulo: 'Android', texto: 'APK nativo (apps/android) que substitui o PWA, com atualização automática e botão de download no painel. Também construído pela VPS.' },
    { titulo: 'Sem loja', texto: 'Nenhum dos dois usa certificado pago ou loja.' },
  ],
  fonte: 'docs/memorias/2026-10-31--claude-code--app-windows.md, AND-app-android--MD_EXECUCAO.md',
};
