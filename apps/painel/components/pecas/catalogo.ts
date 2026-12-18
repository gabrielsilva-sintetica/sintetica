// Catálogo das peças visuais do painel (imagens e loops gerados por IA). Uma peça nova entra AQUI e a tela passa a usar
// sem mudar código de componente. Fluxo de produção (ordem certa, brandbook, scripts): docs/integracoes/pecas-visuais.md.
//
// Cada peça tem sempre a imagem parada (WebP com transparência) e, quando existir, o loop em WebM VP9 com alfa
// (gerado no Grok Imagine ou no Veo a partir da imagem parada e passado por scripts/pecas/alfa.sh). Sem loop, ou com
// movimento reduzido, a imagem parada aparece no lugar.

export type Gerador = 'gpt' | 'gemini' | 'grok' | 'antigravity';
export type GeradorDeLoop = 'grok-imagine' | 'veo' | 'wan';
export type Marca = 'monograma' | 'mascara' | 'corte';

export interface PecaVisual {
  id: string;
  /** o que é na tela, em uma frase */
  descricao: string;
  /** WebP transparente (sempre existe) */
  imagem: string;
  /** WebM VP9 com alfa, em loop sem emenda (opcional) */
  loop?: string;
  geradoPor: Gerador;
  loopPor?: GeradorDeLoop;
  /** marcas do Vega embutidas no desenho (brandbook em docs/marca) */
  marcas?: Marca[];
  /** placa lisa do casco onde a logo é gravada (centro e raio em fração do quadrado da imagem) */
  placa?: { cx: number; cy: number; r: number };
  /** boca da doca de naves desenhada na peça (centro e largura em fração do quadrado da imagem); a porta animada em código cobre essa boca */
  doca?: { cx: number; cy: number; largura: number };
}

const G = '/painel/galaxia';
const C = '/painel/comercial';
const SP = '/painel/spider';

export const PECAS = {
  sol: {
    id: 'sol',
    descricao: 'Sol no centro da galáxia: o Vega, cérebro do painel',
    imagem: `${G}/sol.webp`,
    loop: `${G}/sol-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'veo',
  },
  'estacao-de-batalha': {
    id: 'estacao-de-batalha',
    descricao: 'Estação de batalha de um Grok Bot central, estilo Star Wars: a máscara do Vega acesa no prato do superlaser',
    imagem: `${G}/estacao-de-batalha.webp`,
    loop: `${G}/estacao-de-batalha-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  'estacao-vega': {
    id: 'estacao-vega',
    descricao: 'Estação de comando do Vega: anel atravessado pelo corte, hangares nas laterais e a máscara acesa no núcleo',
    imagem: `${G}/estacao-vega.webp`,
    loop: `${G}/estacao-vega-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  estacao: {
    id: 'estacao',
    descricao: 'Bot de tarefa em órbita do planeta: módulo com a máscara e painéis em forma de corte',
    imagem: `${G}/estacao.webp`,
    loop: `${G}/estacao-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  satelite: {
    id: 'satelite',
    descricao: 'Agente (chat, sessão, VM, CLI) em órbita de quem o comanda: satélite com a placa de vidro onde a logo da ferramenta é gravada',
    imagem: `${G}/satelite.webp`,
    loop: `${G}/satelite-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['corte'],
    placa: { cx: 0.567, cy: 0.514, r: 0.145 },
  },
  nave: {
    id: 'nave',
    descricao: 'Nave nas rotas do Vega: caça esguio apontando para a direita, as fendas dos olhos da máscara no nariz e o corte na fuselagem',
    imagem: `${G}/nave.webp`,
    loop: `${G}/nave-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  'planeta-1': { id: 'planeta-1', descricao: 'Planeta: gigante gasoso com o anel atravessado pelo corte', imagem: `${G}/planeta-1.webp`, loop: `${G}/planeta-1-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['corte'] },
  'planeta-2': { id: 'planeta-2', descricao: 'Planeta: rochoso com a maior fenda de luz no desenho do corte', imagem: `${G}/planeta-2.webp`, loop: `${G}/planeta-2-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['corte'] },
  'planeta-3': { id: 'planeta-3', descricao: 'Planeta: gelo lavanda com a aurora do polo na forma da máscara', imagem: `${G}/planeta-3.webp`, loop: `${G}/planeta-3-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['mascara'] },
  'planeta-4': { id: 'planeta-4', descricao: 'Planeta: oceânico violeta, o olho da tempestade é a máscara', imagem: `${G}/planeta-4.webp`, loop: `${G}/planeta-4-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['mascara'] },
  'planeta-5': { id: 'planeta-5', descricao: 'Planeta: vulcânico, os rios de lava desenham a máscara e o corte', imagem: `${G}/planeta-5.webp`, loop: `${G}/planeta-5-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['mascara', 'corte'] },
  'planeta-6': { id: 'planeta-6', descricao: 'Planeta: tecnológico, as luzes das cidades formam a máscara e o corte', imagem: `${G}/planeta-6.webp`, loop: `${G}/planeta-6-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['mascara', 'corte'] },
  // Planetas próprios dos projetos (Gabriel, 2026-10-30): a logo real da empresa como parte do planeta, sem marca do Vega
  'planeta-k2con': { id: 'planeta-k2con', descricao: 'Planeta do projeto K2CON: a cordilheira laranja ergue os dois picos do símbolo da K2CON', imagem: `${G}/planeta-k2con.webp`, loop: `${G}/planeta-k2con-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'planeta-aurea-custodia': { id: 'planeta-aurea-custodia', descricao: 'Planeta do projeto Áurea Custódia: continentes de ouro desenham o A com colunas do emblema, anel dourado', imagem: `${G}/planeta-aurea-custodia.webp`, loop: `${G}/planeta-aurea-custodia-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'planeta-iocus': { id: 'planeta-iocus', descricao: 'Planeta do projeto IOCUS Park Indoor: o anel arco-íris do ícone do IOCUS envolve o planeta', imagem: `${G}/planeta-iocus.webp`, loop: `${G}/planeta-iocus-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'planeta-fensor': { id: 'planeta-fensor', descricao: 'Planeta do projeto FENSOR: a região verde-esmeralda desenha a seta do símbolo da FENSOR', imagem: `${G}/planeta-fensor.webp`, loop: `${G}/planeta-fensor-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'planeta-via-permuta': { id: 'planeta-via-permuta', descricao: 'Planeta do projeto Via Permuta: as rotas laranja e pretas se entrelaçam no hexágono de fitas da Via Permuta', imagem: `${G}/planeta-via-permuta.webp`, loop: `${G}/planeta-via-permuta-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  // A sede da Sintetica (o Painel A2A), as estações dos projetos da Sintetica e os módulos da infraestrutura real
  'sede-sintetica': { id: 'sede-sintetica', descricao: 'Sede da Sintetica (Painel A2A): estação-quartel-general com o monograma da Sintetica no núcleo, de onde partem as naves', imagem: `${G}/sede-sintetica.webp`, loop: `${G}/sede-sintetica-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'estacao-veluna': { id: 'estacao-veluna', descricao: 'Estação da Veluna: o disco em três setores que formam o V do símbolo', imagem: `${G}/estacao-veluna.webp`, loop: `${G}/estacao-veluna-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'estacao-aprendizado-frontend': { id: 'estacao-aprendizado-frontend', descricao: 'Estação do Distilla: a destilaria em forma de funil, com a gota de luz', imagem: `${G}/estacao-aprendizado-frontend.webp`, loop: `${G}/estacao-aprendizado-frontend-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'estacao-sintetica-site': { id: 'estacao-sintetica-site', descricao: 'Estação-vitrine do site da Sintetica: o monograma no painel de vidro', imagem: `${G}/estacao-sintetica-site.webp`, loop: `${G}/estacao-sintetica-site-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'servico-supabase': { id: 'servico-supabase', descricao: 'Módulo do banco de dados (Supabase): cofre de discos com o raio verde', imagem: `${G}/servico-supabase.webp`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'servico-flydotio': { id: 'servico-flydotio', descricao: 'Módulo dos servidores (Fly.io): o balão-reator onde rodam a API e o Vega', imagem: `${G}/servico-flydotio.webp`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'servico-github': { id: 'servico-github', descricao: 'Módulo do código (GitHub): a forja de repositórios com o gato-polvo', imagem: `${G}/servico-github.webp`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'servico-googledrive': { id: 'servico-googledrive', descricao: 'Módulo dos arquivos (Google Drive): o cofre triangular nas três cores', imagem: `${G}/servico-googledrive.webp`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  'servico-vercel': { id: 'servico-vercel', descricao: 'Módulo da tela publicada (Vercel): a pirâmide-triângulo', imagem: `${G}/servico-vercel.webp`, geradoPor: 'gpt', loopPor: 'grok-imagine' },
  // Estações dos serviços reais e porto orbital (31/10/2026, GPT; `assets-src/servicos/`): cada uma com a marca como parte do casco e a doca de naves aberta
  'estacao-servico-supabase': { id: 'estacao-servico-supabase', descricao: 'Estação do banco (Supabase): cofre de discos sob o monólito esmeralda em forma de raio, com a doca de naves na frente', imagem: `${G}/estacao-servico-supabase.webp`, geradoPor: 'gpt', doca: { cx: 0.46, cy: 0.73, largura: 0.26 } },
  'estacao-servico-fly': { id: 'estacao-servico-fly', descricao: 'Estação da API (Fly.io): casco em asa com o balão-reator violeta e trilho de lançamento de contêineres, doca na proa', imagem: `${G}/estacao-servico-fly.webp`, geradoPor: 'gpt', doca: { cx: 0.715, cy: 0.73, largura: 0.19 } },
  'estacao-servico-vercel': { id: 'estacao-servico-vercel', descricao: 'Estação da tela publicada (Vercel): obelisco-prisma negro sobre a plataforma de lançamento, doca sob o prisma', imagem: `${G}/estacao-servico-vercel.webp`, geradoPor: 'gpt', doca: { cx: 0.5, cy: 0.55, largura: 0.27 } },
  'estacao-servico-github': { id: 'estacao-servico-github', descricao: 'Estação do código (GitHub): disco com o gato-polvo gravado e corredores que se bifurcam como branches, doca na frente', imagem: `${G}/estacao-servico-github.webp`, geradoPor: 'gpt', doca: { cx: 0.51, cy: 0.7, largura: 0.35 } },
  'estacao-servico-googledrive': { id: 'estacao-servico-googledrive', descricao: 'Estação dos arquivos (Google Drive): o triângulo de braços de carga amarelo, verde e azul, doca no braço azul', imagem: `${G}/estacao-servico-googledrive.webp`, geradoPor: 'gpt', doca: { cx: 0.49, cy: 0.74, largura: 0.34 } },
  'porto-orbital': { id: 'porto-orbital', descricao: 'Porto orbital: anel de docas com braços de pórtico e duas baias abertas, de onde as naves saem e onde chegam em volta de um planeta', imagem: `${G}/porto-orbital.webp`, geradoPor: 'gpt', doca: { cx: 0.51, cy: 0.56, largura: 0.28 } },
  estaleiro: {
    id: 'estaleiro',
    descricao: 'Fábrica (Cursor Cloud, Colab, VM): estaleiro orbital em U com braços de solda em volta de uma nave em construção; a máquina sobe, constrói e devolve a branch; placa lisa onde a logo da ferramenta é gravada',
    imagem: `${G}/estaleiro.webp`,
    geradoPor: 'gpt',
    marcas: ['corte'],
    placa: { cx: 0.826, cy: 0.662, r: 0.068 },
  },
  fundicao: {
    id: 'fundicao',
    descricao: 'Indústria de GPU (Colab, Kaggle, Lightning, Modal): fundição orbital com o cadinho âmbar no núcleo, radiadores em leque e a placa lisa onde a logo da ferramenta é gravada',
    imagem: `${G}/fundicao.webp`,
    loop: `${G}/fundicao-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'wan',
    marcas: ['corte'],
    placa: { cx: 0.805, cy: 0.566, r: 0.058 },
  },
  cruzador: {
    id: 'cruzador',
    descricao: 'Gerente (Claude Code, Antigravity, GPT de desktop, Cursor CLI): cruzador em cunha com a ponte elevada, duas naceles violeta e a placa lisa no flanco onde a logo da ferramenta é gravada',
    imagem: `${G}/cruzador.webp`,
    geradoPor: 'gpt',
    marcas: ['corte'],
    placa: { cx: 0.59, cy: 0.47, r: 0.04 },
  },
  worker: {
    id: 'worker',
    descricao: 'Worker: um chat aberto numa guia de navegador por um agente; drone de manutenção com a máscara como cabeça e o corte nas asas',
    imagem: `${G}/worker.webp`,
    loop: `${G}/worker-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  carga: {
    id: 'carga',
    descricao: 'Carga: o resultado que um worker acabou de entregar, voando até a estação de quem o comanda; contêiner com a máscara na face',
    imagem: `${G}/carga.webp`,
    loop: `${G}/carga-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  // Carta comercial (Clientes → Comercial): os portais de salto são as etapas do funil; cada negócio é um cargueiro
  'portal-de-salto': {
    id: 'portal-de-salto',
    descricao: 'Portal de salto de uma etapa do funil: anel de metal grafite com a máscara acesa no topo, o corte lilás num segmento e a espiral de energia violeta',
    imagem: `${C}/portal-de-salto.webp`,
    loop: `${C}/portal-de-salto-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  cargueiro: {
    id: 'cargueiro',
    descricao: 'Cargueiro de um negócio na rota comercial: três contêineres lilás, violeta e gelo, as fendas da máscara na cabine, o corte no casco e a placa lisa onde a marca do cliente é gravada',
    imagem: `${C}/cargueiro.webp`,
    loop: `${C}/cargueiro-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
    placa: { cx: 0.652, cy: 0.504, r: 0.022 },
  },
  // Partes do interior do negócio (L2 da carta comercial): módulos orbitais com alfa no estilo das estações do porto
  'parte-proposta': {
    id: 'parte-proposta',
    descricao: 'Módulo orbital da Proposta no interior do negócio (L2): arquivo hexagonal de metal grafite escuro com garras de atracação e blueprint holográfico violeta e verde-água',
    imagem: `${C}/parte-proposta.webp`,
    geradoPor: 'antigravity',
  },
  'parte-contrato': {
    id: 'parte-contrato',
    descricao: 'Módulo orbital do Contrato no interior do negócio (L2): cofre octogonal blindado de metal grafite com anéis de pacto entrelaçados em verde-água e violeta',
    imagem: `${C}/parte-contrato.webp`,
    geradoPor: 'antigravity',
  },
  'parte-contatos': {
    id: 'parte-contatos',
    descricao: 'Módulo orbital dos Contatos no interior do negócio (L2): anel de comando com três cúpulas de aliança e farol central do decisor em verde-água e violeta',
    imagem: `${C}/parte-contatos.webp`,
    geradoPor: 'antigravity',
  },
  'parte-reunioes': {
    id: 'parte-reunioes',
    descricao: 'Módulo orbital das Reuniões no interior do negócio (L2): rotunda de sincronia com anéis giroscópicos e mesa holográfica rodeada por seis cápsulas',
    imagem: `${C}/parte-reunioes.webp`,
    geradoPor: 'antigravity',
  },
  'parte-whatsapp': {
    id: 'parte-whatsapp',
    descricao: 'Módulo orbital do WhatsApp no interior do negócio (L2): antena parabólica de hipercomunicação com ondas concêntricas verde-água e violeta',
    imagem: `${C}/parte-whatsapp.webp`,
    geradoPor: 'antigravity',
  },
  'parte-atividades': {
    id: 'parte-atividades',
    descricao: 'Módulo orbital das Atividades no interior do negócio (L2): reator de telemetria em metal grafite com câmara de onda de pulso 3D verde-água e violeta',
    imagem: `${C}/parte-atividades.webp`,
    geradoPor: 'antigravity',
  },
  'parte-passo': {
    id: 'parte-passo',
    descricao: 'Módulo orbital do Próximo passo no interior do negócio (L2): farol direcional em chevron com feixe de navegação verde-água e violeta',
    imagem: `${C}/parte-passo.webp`,
    geradoPor: 'antigravity',
  },
  edwin: {
    id: 'edwin',
    descricao: 'Edwin no L3 da carta comercial: drone gravador de bordo de cobre e latão com dois carretes de fita acesos nos olhos, equalizador na boca, fones laterais e antena com LED vermelho de gravação',
    imagem: `${C}/edwin.webp`,
    geradoPor: 'gpt',
  },
  astronauta: {
    id: 'astronauta',
    descricao: 'Comercial humano no L3 da carta comercial: astronauta compacto em traje espacial grafite escuro com viseira espelhada sem rosto definido, telemetria em verde-água e violeta no peito e mochila propulsora',
    imagem: `${C}/astronauta.webp`,
    geradoPor: 'gpt',
  },
  // Spider (2026-10-30): o Especialista da teia. GPT (retrato e estação) com upscaling no Gemini Pro; loop do hero no Grok Imagine
  'spider-hero': {
    id: 'spider-hero',
    descricao: 'Retrato do Spider: aranha mecânica de aço frio com lentes e núcleo acesos e o fio de luz que é a teia',
    imagem: `${SP}/spider-hero.webp`,
    loop: `${SP}/spider-hero-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
  },
  // as aranhas do Spider (mapa da /spider e galáxia viva, 31/10): o tronco visto de cima, com alfa (Gemini Pro, 2048 px)
  'aranha-corpo': {
    id: 'aranha-corpo',
    descricao: 'Tronco da aranha do Spider visto de cima: placas de aço frio, lentes na cabeça e o núcleo aceso no tórax, sem as pernas (as pernas são vetor)',
    imagem: `${SP}/mapa/aranha-corpo.webp`,
    geradoPor: 'gemini',
  },
  'spider-hero-conserta': {
    id: 'spider-hero-conserta',
    descricao: 'Spider consertando: o arco de solda na ponta do fio solta faíscas âmbar e o núcleo pulsa mais rápido',
    imagem: `${SP}/spider-hero.webp`,
    loop: `${SP}/spider-hero-conserta-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
  },
  'estacao-spider': {
    id: 'estacao-spider',
    descricao: 'Estação do Spider: o centro-teia da frota, tórax blindado e oito braços com nós de atracação ligados por fios de luz',
    imagem: `${G}/estacao-spider.webp`,
    loop: `${G}/estacao-spider-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
  },
  // Fábrica de peças 4K (galáxia viva, 31/10): ações dos agentes sobre as seções e as camadas da frota. Cada uma também tem
  // pirâmide `pecas/<id>` no bucket galaxia-lod (4096 px); a imagem daqui é a parada de 1024 px e a mini de 256 px.
  'andaime-orbital': {
    id: 'andaime-orbital',
    descricao: 'Andaime orbital: gaiola de treliça de grafite com nós de luz, vazia no meio para envolver a estação enquanto uma execução trabalha nela',
    imagem: `${G}/andaime-orbital.webp`,
    geradoPor: 'gemini',
  },
  'feixe-de-trabalho': {
    id: 'feixe-de-trabalho',
    descricao: 'Feixe de trabalho: luz verde-água e violeta em diagonal, com fagulhas na ponta, que liga a nave ao ponto onde ela age',
    imagem: `${G}/feixe-de-trabalho.webp`,
    geradoPor: 'gpt',
  },
  'nave-distilla-pintar': {
    id: 'nave-distilla-pintar',
    descricao: 'Drone pintor da Distilla: dois braços articulados com bicos que espalham leques de tinta de luz violeta e verde-água',
    imagem: `${G}/nave-distilla-pintar.webp`,
    geradoPor: 'gemini',
  },
  'nave-distilla-reconstruir': {
    id: 'nave-distilla-reconstruir',
    descricao: 'Nave de obra da Distilla: quatro guindastes robóticos seguram um painel novo de casco, faísca de solda e porão com painéis empilhados',
    imagem: `${G}/nave-distilla-reconstruir.webp`,
    geradoPor: 'gemini',
  },
  'nave-gerente': {
    id: 'nave-gerente',
    descricao: 'Gerente: cruzador de comando longo com torre de ponte, anel de antenas, três hangares com workers e luz violeta no dorso',
    imagem: `${G}/nave-gerente.webp`,
    geradoPor: 'gemini',
  },
  'nave-worker': {
    id: 'nave-worker',
    descricao: 'Worker: drone pequeno de uma cabine, dois braços de ferramenta, luz verde-água de trabalho e um propulsor',
    imagem: `${G}/nave-worker.webp`,
    geradoPor: 'gpt',
  },
  'industria-orbital': {
    id: 'industria-orbital',
    descricao: 'Indústria: fábrica orbital com núcleo de fundição em luz violeta, braços de esteira, baias de produção e pátio de doca',
    imagem: `${G}/industria-orbital.webp`,
    geradoPor: 'gpt',
  },
  'vm-modulo': {
    id: 'vm-modulo',
    descricao: 'VM: barcaça de computação com fileiras de aletas de GPU em verde-água, anel de energia numa ponta e mastro de dados na outra',
    imagem: `${G}/vm-modulo.webp`,
    geradoPor: 'gpt',
  },
  'acao-andaime': {
    id: 'acao-andaime',
    descricao: 'Andaime de obra sobre a seção: treliça de três andares em metal claro com juntas âmbar luminosas, aberta no meio',
    imagem: `${G}/acao-andaime.webp`,
    geradoPor: 'gpt',
  },
  'acao-drone-de-pintura': {
    id: 'acao-drone-de-pintura',
    descricao: 'Nave-pincel da Distilla: casco em gota de vidro rosa-lilás, bico emissor na frente e dois tanques de tinta luminosa',
    imagem: `${G}/acao-drone-de-pintura.webp`,
    geradoPor: 'gpt',
  },
  'acao-feixe-de-pintura': {
    id: 'acao-feixe-de-pintura',
    descricao: 'Feixe de pintura: cone fino rosa que se abre numa névoa de partículas e respingos de tinta luminosa (mistura screen)',
    imagem: `${G}/acao-feixe-de-pintura.webp`,
    geradoPor: 'gpt',
  },
  'acao-faiscas-de-fundicao': {
    id: 'acao-faiscas-de-fundicao',
    descricao: 'Faíscas da fundição pousada: leque laranja de faíscas e gotas de metal incandescente',
    imagem: `${G}/acao-faiscas-de-fundicao.webp`,
    geradoPor: 'gpt',
  },
  'acao-guindaste-de-estaleiro': {
    id: 'acao-guindaste-de-estaleiro',
    descricao: 'Guindaste do estaleiro pousado: braço articulado em metal claro com cabo, gancho e luz âmbar na ponta',
    imagem: `${G}/acao-guindaste-de-estaleiro.webp`,
    geradoPor: 'gpt',
  },
  'acao-anel-de-obra': {
    id: 'acao-anel-de-obra',
    descricao: 'Anel de obra no chão do planeta: círculo segmentado holográfico com marcas de canteiro, tom claro para receber cor por cima',
    imagem: `${G}/acao-anel-de-obra.webp`,
    geradoPor: 'gpt',
  },
} as const satisfies Record<string, PecaVisual>;

export type IdDaPeca = keyof typeof PECAS;

export function peca(id: IdDaPeca): PecaVisual {
  return PECAS[id];
}
