/**
 * Para espalhar em todo `<image>` dentro de um SVG que a câmera move (galáxia, superfície, cinturão, ladrilhos do motor
 * de níveis): `<image {...DECODIFICAR_NA_HORA} href=… />`.
 *
 * No Chrome do Android e no WebView do APK, imagem grande é decodificada em segundo plano ("checker-imaging") e o
 * quadro sai sem ela até a decodificação chegar; com a galáxia mudando a cada quadro (câmera, órbitas, naves), ela não
 * chega nunca e o sol e os planetas somem, sobrando o céu (canvas). Visto no Android 15 com o WebView 128 em modo toque
 * (redroid na VPS, 31/10); com `decoding="sync"` as imagens entram no mesmo quadro. O desktop não usa esse caminho.
 */
export const DECODIFICAR_NA_HORA = { decoding: 'sync' } as Record<string, string>;
