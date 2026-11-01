import type { ItemEmConstrucao } from '../types';

// O que ainda não está pronto ou não foi conferido, lido dos MDs de execução em 01/11/2026. Atualize a cada versão:
// cada item diz de onde veio, para quem atualizar conferir a fonte antes de repetir.
export const EM_CONSTRUCAO: ItemEmConstrucao[] = [
  {
    titulo: 'Peças 4K da galáxia',
    estado: 'em-andamento',
    texto: 'A fábrica já publicou 74 peças (e o índice tem 108 corpos), mas parte das peças antigas ainda é cortada pelo motor enquanto as novas chegam; ações e camadas ficam em vetor até a troca.',
    fonte: 'GVI-galaxia-viva--MD_EXECUCAO.md (fechamento de 01/11), GVI-fabrica-de-pecas--MD_EXECUCAO.md',
  },
  {
    titulo: 'Conferência da galáxia viva em 1440 e 375',
    estado: 'nao-conferido',
    texto: 'O controle confirmou o código no deploy de produção, mas não refez a tela; cada frente conferiu a sua. Uma conferência única, de ponta a ponta, ainda não foi feita.',
    fonte: 'GVI-galaxia-viva--MD_EXECUCAO.md',
  },
  {
    titulo: 'Máquina viva que cria peças sozinha',
    estado: 'em-andamento',
    texto: 'O teste com IA fechou e o timer de 20 minutos roda. O envio ao Colab estava apenas desenhado na conferência de 31/10.',
    fonte: 'GVI-maquina-viva--MD_EXECUCAO.md',
  },
  {
    titulo: 'Loops de vídeo com Wan 2.2 no Colab',
    estado: 'em-andamento',
    texto: 'Pedidos ao chat Estúdio Wan, ainda a cobrar pela fábrica.',
    fonte: 'GVI-galaxia-viva--MD_EXECUCAO.md',
  },
  {
    titulo: 'Carta comercial como ambiente do Universo',
    estado: 'a-fazer',
    texto: 'A carta já tem o gancho para viajar, mas o ambiente "comercial" ainda não foi registrado no Universo nem no contrato dos portais.',
    fonte: 'CGV-comercial-galaxia-viva--MD_EXECUCAO.md',
  },
  {
    titulo: 'Vozes de bordo',
    estado: 'em-andamento',
    texto: 'Faltavam cerca de dez vozes (as áreas novas, a saída do portal e os anúncios de fliperama) porque a cota gratuita do gerador de voz acabou. Sem a voz, a chegada toca só o som.',
    fonte: 'TRI-trilha-animacoes--MD_EXECUCAO.md',
  },
  {
    titulo: 'Rádio do Spider ao aproximar',
    estado: 'nao-conferido',
    texto: 'O áudio do rádio ao aproximar de um corpo não foi conferido ao vivo.',
    fonte: 'docs/memorias/2026-10-30--claude-code--spider-mapa.md',
  },
  {
    titulo: 'Propostas: DOIZ',
    estado: 'nao-conferido',
    texto: 'A proposta da DOIZ foi pedida à frota e a entrega ainda não foi conferida; faltam razão social e CNPJ. Os itens marcados [novo] do método de propostas esperam decisão do Gabriel.',
    fonte: 'CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md, C4-propostas-e-contratos--MD_EXECUCAO.md',
  },
  {
    titulo: 'Oportunidade de expansão no CRM',
    estado: 'depende-do-gabriel',
    texto: 'O formato ainda não foi escolhido.',
    fonte: 'CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md',
  },
  {
    titulo: 'Frota do Grok: Privacy Mode do Cursor e T11',
    estado: 'depende-do-gabriel',
    texto: 'Seguem como no registro da frota; o Higgsfield no navegador também pede autenticação que só o Gabriel faz.',
    fonte: 'CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md',
  },
  {
    titulo: 'Indexação de memória do Vega',
    estado: 'em-andamento',
    texto: 'A indexação por embeddings do Gemini recusou um lote; a BASE do Vega é atualizada a cada versão com cache:atualizar e memoria:indexar.',
    fonte: 'CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md',
  },
  {
    titulo: 'Apps de Windows e Android',
    estado: 'nao-conferido',
    texto: 'O botão de download do Android e o contrato comum com o Windows foram registrados como pendentes de conferência em 31/10.',
    fonte: 'CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md',
  },
  {
    titulo: 'Este guia',
    estado: 'em-andamento',
    texto: 'O tour sobre a tela real mostra o passo em um cartão, mas ainda não destaca elementos específicos da tela. O conteúdo é lido dos MDs e precisa ser atualizado a cada versão.',
    fonte: 'GUIA-tutorial--MD_EXECUCAO.md',
  },
];
