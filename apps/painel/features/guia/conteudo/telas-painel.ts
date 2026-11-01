import type { TelaDoGuia } from '../types';

// Seção "Painel" do menu: Galáxia, Centro de comando, Edwin, Spider, Universo e o próprio Guia.
export const TELAS_PAINEL: TelaDoGuia[] = [
  {
    id: 'galaxia',
    resumo: 'A frota inteira vista como uma galáxia ao vivo. É a página inicial.',
    serve: 'Ver de relance quem está trabalhando, em que projeto, com que velocidade, e entrar em qualquer corpo até chegar ao detalhe.',
    mostra: [
      'O sol no centro, os Diretores e as estações do Vega, os planetas (um por projeto) e as luas, que são os agentes.',
      'Naves indo e voltando no sentido dos dados: pedido indo, resultado voltando.',
      'A velocidade de execução e de entrega, os controles retráteis (navegação, busca, camadas, minimapa) e o painel lateral do projeto escolhido.',
    ],
    faz: [
      'Dar zoom (roda do mouse, pinça no celular) e arrastar; chegar de perto numa seção para abrir o projeto sem perder o zoom.',
      'Buscar um corpo, uma seção ou um agente; ligar e desligar camadas; abrir o cartão de quem está sob o mouse.',
      'Ouvir o rádio de um corpo (a partir de 3x de zoom) e abrir uma conversa do Vega focada no agente escolhido.',
    ],
    atalhos: ['+ e − : zoom', '0 : voltar à visão inicial', 'F : tela cheia', 'Setas : mover a câmera', 'Esc : sair do foco', '/?foco=<projeto> : abre já no corpo'],
    passos: [
      { titulo: 'O centro', texto: 'O sol é a sede. Em volta dele ficam os Diretores e as estações do Vega; o que está mais longe é mais periférico na cadeia.' },
      { titulo: 'Os planetas', texto: 'Cada planeta é um projeto. Quem trabalha nele aparece em órbita. Passe o mouse para o cartão "Por que aqui": toda posição tem um motivo tirado de dado real.' },
      { titulo: 'As naves', texto: 'Cada nave é tráfego de verdade entre dois corpos. Clique numa nave para ouvir a conversa da rota.' },
      { titulo: 'Aproximar', texto: 'Com o zoom, o planeta mostra a superfície e as seções do projeto. Quem está agindo numa seção aparece trabalhando e some quando acaba.' },
    ],
    fonte: 'apps/painel/features/agentes/frota/README.md',
  },
  {
    id: 'comando',
    resumo: 'A central de comando: a hierarquia da operação, a eficiência e o que roda sozinho.',
    serve: 'Responder "como está a operação agora e quanto ela custa", sem abrir cada tela.',
    mostra: [
      'O mapa da operação: Painel → Vega → fila no banco → Diretor → Gerentes, Indústrias e Workers, com a resposta voltando; os Especialistas ligados direto ao sol.',
      'A hierarquia por camada, com quem está online ou trabalhando e a latência dos Diretores.',
      'Eficiência e velocidade: custo e cache do Vega, fila de comandos, rotinas, cotas das contas e sinais de atenção.',
      'As tarefas recorrentes (código e Grok Machines) e a nota do dia.',
    ],
    faz: ['Passar o mouse num ponto do mapa para ver a ficha de quem está ali.', 'Aprovar ou recusar confirmações pendentes.', 'Acompanhar as execuções ativas e o fluxo ao vivo.'],
    atalhos: ['g c : abre a Central de comando'],
    passos: [
      { titulo: 'Mapa da operação', texto: 'Siga o caminho de um pedido, da esquerda para a direita. O número de partículas em cada ligação vem de contagens reais.' },
      { titulo: 'Hierarquia', texto: 'Cada faixa mostra quantos estão online ou trabalhando. O que está vazio fica vazio: nada é inventado.' },
      { titulo: 'Eficiência', texto: 'Custo e cache do Vega, latência por Diretor, velocidade de entrega e cotas. Os sinais de atenção reúnem o que merece olho.' },
      { titulo: 'Rodando sozinho', texto: 'Tarefas recorrentes com quem executa, de quanto em quanto tempo, a última vez e o resultado.' },
    ],
    fonte: 'apps/painel/features/comando/README.md',
  },
  {
    id: 'edwin',
    resumo: 'O gravador de bordo: transforma gravação, texto e anexos em tarefas, CRM, propostas e conversas do Vega.',
    serve: 'Despejar uma ideia, uma reunião ou um briefing sem organizar nada: o Edwin transcreve, resume e propõe os blocos de ação.',
    mostra: [
      'O deck de gravação: VU de agulha, dois carretes de fita (limite de 1 hora), o Edwin como botão de gravar e a lâmpada de estado (REC, PAUSA, SUBINDO).',
      'O boletim com os números reais das viagens e a rota de cada pedido até o Diretor.',
      'O pedido aberto: resumo, transcrição e os blocos de ação para escolher e iniciar.',
    ],
    faz: [
      'Gravar (a gravação sobe em partes de 20 s e continua mesmo com instabilidade), escrever texto ou anexar arquivos do Chat.',
      'Escolher o contexto (cliente, projeto) no seletor e dar um título.',
      'Iniciar os blocos propostos: cobre = o painel faz na hora; roxo = o Vega delega.',
    ],
    atalhos: ['Botão flutuante do Edwin, acima do Vega, em qualquer tela', 'Botão "Gravar com o Edwin" no cliente, no negócio do CRM e no Chat'],
    passos: [
      { titulo: 'Gravar', texto: 'Aperte o Edwin para gravar. O microfone aparece no VU; a fita corre até o limite de 1 hora.' },
      { titulo: 'Contexto', texto: 'Diga a que cliente ou projeto a gravação pertence, para o resultado cair no lugar certo.' },
      { titulo: 'Viagem', texto: 'A cápsula percorre a rota até o Diretor, que transcreve com Workers gratuitos.' },
      { titulo: 'Blocos de ação', texto: 'No fim vêm os blocos (tarefa, CRM, proposta, conversa). Escolha quais iniciar.' },
    ],
    fonte: 'apps/painel/features/edwin/README.md',
  },
  {
    id: 'spider',
    resumo: 'O Especialista que vigia a teia dos agentes, com o mapa ao vivo, os casos e as sondas da máquina.',
    serve: 'Ver o que está preso, o que errou e o que o Spider está consertando; e navegar pela estrutura inteira no mapa.',
    mostra: [
      'O retrato do Spider por estado, o placar e o botão "Rodar o ciclo agora".',
      'O mapa ao vivo (zoom de 0,025x a 14x): empresas, projetos, tarefas, a frota, as aranhas e o rádio.',
      'Os casos em abas (abertos, com a IA, resolvidos), os logs que os Diretores mandam, filas e latências, e as sondas e a máquina (memória, disco, carga).',
    ],
    faz: ['Dar zoom e arrastar o mapa, buscar tarefa, projeto, empresa ou agente.', 'Abrir um caso e a conversa do Spider.', 'Ir à galáxia pelo "Ver na galáxia" do inspetor.'],
    atalhos: ['+ e − : zoom', '0 : ver tudo', 'Setas : mover', 'Esc : sair do foco', '/spider?foco=<slug> : voa até o agente, projeto ou empresa'],
    passos: [
      { titulo: 'O mapa', texto: 'No alto fica a estação do Spider; fios de cada empresa e da frota chegam nela. Veja a explicação completa em "Mapa do Spider".' },
      { titulo: 'Os casos', texto: 'Cada caso aberto tem a sua aranha agindo no alvo. Fechado o caso, o fio recolhe.' },
      { titulo: 'Logs e fluxo', texto: 'Quem manda log, onde há fila, erros e pedidos repetidos.' },
      { titulo: 'Sondas', texto: 'Se um serviço ou a máquina onde o Spider roda estiver apertado, aparece aqui.' },
    ],
    fonte: 'apps/painel/features/spider/README.md',
  },
  {
    id: 'universo',
    resumo: 'A galáxia e o mapa do Spider num mundo só, ligados por portais reais.',
    serve: 'Passar de um ambiente a outro com o zoom, sem trocar de página: entrar num planeta leva ao projeto dele no mapa.',
    mostra: ['O ambiente atual, com a câmera própria dele.', 'O corpo em foco, com o botão "Entrar", e a lista de portais no menu.'],
    faz: ['Aproximar um portal até ele encher a tela para atravessar; afastar para voltar.', 'Saltar direto, pelo menu ou por ?ambiente=.'],
    atalhos: ['Alt+1, Alt+2, Alt+3 : viaja para a galáxia, o mapa do Spider e o Universo', 'Alt+H : abre e recolhe a bússola de ambientes', '/universo?ambiente=galaxia|spider&foco=<dado>'],
    passos: [
      { titulo: 'Escolha um corpo', texto: 'Um planeta da galáxia que também existe no mapa (mesmo projeto) é um portal.' },
      { titulo: 'Aproxime', texto: 'Quando o portal ocupa mais de um terço da tela e está perto do centro, a câmera atravessa.' },
      { titulo: 'Volte', texto: 'Afastando o zoom no ambiente de dentro, a câmera volta ao de fora, com o corpo de origem no centro.' },
    ],
    fonte: 'docs/integracoes/universo.md',
  },
  {
    id: 'guia',
    resumo: 'Este guia: explica o painel inteiro a quem nunca o viu.',
    serve: 'Aprender o painel sem perguntar a ninguém e ver o que ainda está em construção.',
    mostra: ['Índice lateral, busca, o que há de novo, o tour de cada tela, as visualizações, a plataforma e a seção "Em construção".'],
    faz: ['Buscar qualquer assunto pela caixa de busca.', 'Abrir "Ver na tela": a tela real abre com um cartão do tour por cima, passo a passo.'],
    atalhos: ['/ : foca a busca do guia', 'g h : abre o Guia (a partir de qualquer tela)'],
    passos: [
      { titulo: 'Comece pelo índice', texto: 'À esquerda (no celular, no botão "Índice") ficam todas as seções, na ordem do menu.' },
      { titulo: 'Use a busca', texto: 'Digite um termo (por exemplo "fila", "zoom", "proposta") e só o que contém o termo fica visível.' },
      { titulo: 'Veja na tela', texto: 'Em cada tela do tour, o botão leva à tela real com o tour por cima.' },
    ],
    fonte: 'apps/painel/features/guia/README.md',
  },
];
