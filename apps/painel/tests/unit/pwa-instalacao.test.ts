// Regras do PWA: que caminho de instalação oferecer e em que aparelho mostrar o cartão.
import { describe, expect, it } from 'vitest';
import { caminhoDeInstalacao, ehCelularOuTablet, ehIos, ehWindows } from '../../lib/pwa/instalacao';

const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36';

describe('lib/pwa/instalacao', () => {
  it('prioridade: instalado > evento do Chrome > iPhone/iPad > menu do navegador', () => {
    expect(caminhoDeInstalacao({ instalado: true, temEvento: true, ios: true })).toBe('installed');
    expect(caminhoDeInstalacao({ instalado: false, temEvento: true, ios: true })).toBe('prompt');
    expect(caminhoDeInstalacao({ instalado: false, temEvento: false, ios: true })).toBe('ios');
    expect(caminhoDeInstalacao({ instalado: false, temEvento: false, ios: false })).toBe('manual');
  });

  it('no computador com Windows o caminho é o programa instalável (menos quando já está instalado)', () => {
    expect(caminhoDeInstalacao({ instalado: false, temEvento: true, ios: false, windows: true })).toBe('windows');
    expect(caminhoDeInstalacao({ instalado: true, temEvento: false, ios: false, windows: true })).toBe('installed');
    expect(ehWindows(DESKTOP)).toBe(true);
    expect(ehWindows(ANDROID)).toBe(false);
    expect(ehWindows(IPHONE)).toBe(false);
  });

  it('reconhece iPhone e o iPad que se apresenta como Mac (tem toque)', () => {
    expect(ehIos(IPHONE, 5)).toBe(true);
    expect(ehIos(IPAD, 5)).toBe(true);
    expect(ehIos(IPAD, 0)).toBe(false); // Mac de verdade
    expect(ehIos(ANDROID, 5)).toBe(false);
  });

  it('cartão só no celular e no tablet, nunca no computador', () => {
    expect(ehCelularOuTablet({ userAgent: ANDROID, toques: 5, ponteiroGrosso: true, largura: 412 })).toBe(true);
    expect(ehCelularOuTablet({ userAgent: IPAD, toques: 5, ponteiroGrosso: true, largura: 1180 })).toBe(true);
    expect(ehCelularOuTablet({ userAgent: DESKTOP, toques: 0, ponteiroGrosso: false, largura: 1440 })).toBe(false);
    expect(ehCelularOuTablet({ userAgent: DESKTOP, toques: 0, ponteiroGrosso: false, largura: 800 })).toBe(false);
  });
});
