// @painel/vega — o personagem Vega (contrato 10 revisado).
// Som e comandos secretos ficam fora daqui: carregam sob demanda.

export * from './tipos';
export * from './geometria';
export * from './geometria-marca';
export { reacaoDoEvento, eventoDoStream, descreverReacao, tabelaDeReacoes, type Reacao, type LinhaDaTabela } from './reacoes';
export { FALAS, INTERVALO_MINIMO_MS, criarOrcamentoDePiada, falaDeSegredo, type ContextoDaFala, type OrcamentoDePiada } from './piadas';
export {
  PRIORIDADE,
  DURACAO_PADRAO_MS,
  PERMANENCIA_MINIMA_MS,
  ROLLING_DEPOIS_DE_MS,
  criarMaquina,
  sinalizar,
  limpar,
  resolver,
  candidato,
  proximaRevisaoEmMs,
  type Maquina,
} from './maquina';
export {
  CHAVE_DAS_PREFERENCIAS,
  VEGA_BRINCADEIRA_PADRAO,
  PREFERENCIAS_PADRAO,
  lerPreferencias,
  salvarPreferencias,
  type PreferenciasDoVega,
} from './preferencias';
export { useMovimentoReduzido, useLoopPausado, movimentoReduzidoAgora } from './movimento';
export { VegaEstilos } from './estilos';
export { VegaMarca, VegaGlyph, VegaEstrela, rotuloDoVega, type VegaMarcaProps, type VegaGlyphProps } from './VegaMarca';
export { VegaMarcaCanvas, type VegaMarcaCanvasProps } from './VegaMarcaCanvas';
export { VegaMascara, VegaCarregando, VegaLockup, type VegaMascaraProps } from './VegaMascara';
export { VegaAbertura, type VegaAberturaProps } from './VegaAbertura';
export { VegaNucleo, type VegaNucleoProps, type PontaA2AView } from './VegaNucleo';
export { VegaMapaA2A, type VegaMapaA2AProps, type NoA2A, type EventoHistorico, DADOS_DEMO_NOS } from './VegaMapaA2A';
export { VegaWordmark, type VegaWordmarkProps } from './VegaWordmark';
export { VegaRouting, posicaoDoNo } from './VegaRouting';
export { VegaGolpe, VegaCenaOnda } from './sobreposicoes';
export { VegaProvider, useVega, type ValorDoVega, type FalaDoVega } from './contexto';
export {
  VegaAoVivo,
  VegaAvatar,
  VegaFala,
  VegaGarraCaida,
  VegaGrade,
  VegaLifeBar,
  VegaSequencia,
  VegaRodada,
} from './componentes';
export {
  useVegaFavicon,
  useVegaTitle,
  iconeDoEstado,
  corDoEstado,
  tituloComPendencias,
  formatarTituloVega,
  desenharMonogramaFavicon,
} from './aba';
export * from './distilla';
export * from './atlas';
