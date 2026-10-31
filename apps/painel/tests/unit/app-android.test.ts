import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PwaDoPainel } from '../../components/pwa/PwaDoPainel';
import { ehAndroid, formatarTamanho, infoDoApp, lerVersaoDoApk } from '../../lib/app/android';
import { lerLatestYml } from '../../lib/app/distribuicao';
import { caminhoDeInstalacao } from '../../lib/pwa/instalacao';

vi.mock('next/navigation', () => ({
  usePathname: () => '/login',
}));

const PUBLICO_APP = path.resolve(__dirname, '../../public/painel/app');

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('app Android', () => {
  it('reconhece o app pela ponte e pelo user agent', () => {
    expect(infoDoApp('x', { plataforma: 'android', versao: '1.0.0', build: 2 })).toEqual({ plataforma: 'android', versao: '1.0.0', build: 2 });
    expect(infoDoApp('Mozilla/5.0 (Linux; Android 15) Chrome/130 SinteticaApp/android/1.2.3')).toEqual({ plataforma: 'android', versao: '1.2.3', build: 0 });
    expect(infoDoApp('Mozilla/5.0 (Linux; Android 15) Chrome/130')).toBeNull();
  });
  it('detecta Android e formata o tamanho', () => {
    expect(ehAndroid('Mozilla/5.0 (Linux; Android 15)')).toBe(true);
    expect(ehAndroid('Mozilla/5.0 (iPhone)')).toBe(false);
    expect(formatarTamanho(337744)).toBe('0,3 MB');
    expect(formatarTamanho(12 * 1024 * 1024)).toBe('12 MB');
  });
  it('lê o android.json e rejeita lixo', () => {
    expect(lerVersaoDoApk({ versao: '1.0.0', build: 2, url: '/painel/app/sintetica-painel.apk', tamanho: 10, sha256: 'ab' })?.build).toBe(2);
    expect(lerVersaoDoApk({ versao: '1.0.0' })).toBeNull();
    expect(lerVersaoDoApk(null)).toBeNull();
  });
  it('o APK é o caminho principal no Android; instalado vence tudo', () => {
    expect(caminhoDeInstalacao({ instalado: false, temEvento: true, ios: false, apk: true })).toBe('apk');
    expect(caminhoDeInstalacao({ instalado: true, temEvento: true, ios: false, apk: true })).toBe('installed');
    expect(caminhoDeInstalacao({ instalado: false, temEvento: true, ios: false })).toBe('prompt');
  });
  it('publica o ícone do cartão Android em 128 e 256 px (PNG e WebP com canal alfa)', () => {
    for (const tam of [128, 256] as const) {
      const png = fs.readFileSync(path.join(PUBLICO_APP, `icone-android-${tam}.png`));
      const webp = fs.readFileSync(path.join(PUBLICO_APP, `icone-android-${tam}.webp`));
      // Cabeçalho IHDR do PNG: largura (bytes 16..19), altura (20..23), colorType = 6 (RGBA, byte 25)
      expect(png.readUInt32BE(16)).toBe(tam);
      expect(png.readUInt32BE(20)).toBe(tam);
      expect(png[25]).toBe(6);
      expect(webp.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(webp.subarray(8, 12).toString('ascii')).toBe('WEBP');
    }
  });
  it.each([375, 768])('aplica o ícone Android com alfa no cartão em %ipx e preserva o ícone padrão fora do ramo Android', async (largura) => {
    vi.useFakeTimers();
    sessionStorage.clear();
    Object.defineProperty(window, 'innerWidth', { value: largura, configurable: true, writable: true });
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36',
      configurable: true,
    });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5, configurable: true });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ versao: '1.1.0', build: 6, url: '/painel/app/sintetica-painel.apk', tamanho: 342488, sha256: '86ccb2' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const { container, unmount } = render(React.createElement(PwaDoPainel));
    await act(async () => {
      await Promise.resolve();
      vi.advanceTimersByTime(2700);
    });

    expect(screen.getByText('Baixar APK')).toBeTruthy();
    const source = container.querySelector('picture source');
    const img = container.querySelector('picture img');
    expect(source?.getAttribute('srcset')).toBe('/painel/app/icone-android-128.webp 1x, /painel/app/icone-android-256.webp 2x');
    expect(img?.getAttribute('src')).toBe('/painel/app/icone-android-128.png');
    expect(img?.getAttribute('srcset')).toBe('/painel/app/icone-android-128.png 1x, /painel/app/icone-android-256.png 2x');
    unmount();

    // Fora do ramo Android (ex.: Windows 1440px), continua o ícone padrão
    Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true, writable: true });
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36',
      configurable: true,
    });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 0, configurable: true });
    const win = render(React.createElement(PwaDoPainel));
    await act(async () => {
      vi.advanceTimersByTime(2700);
    });
    expect(win.container.querySelector('picture')).toBeNull();
    expect(win.container.querySelector('img')?.getAttribute('src')).toBe('/painel/brand/icon-192.png');
    win.unmount();
  });
  it('lê versão e tamanho do latest.yml do Windows', () => {
    const yml = "version: 0.1.3\nfiles:\n  - url: Painel-A2A-Setup.exe\n    sha512: abc==\n    size: 87654321\npath: Painel-A2A-Setup.exe\nsha512: abc==\nreleaseDate: '2026-10-31T10:00:00.000Z'\n";
    expect(lerLatestYml(yml)).toEqual({ versao: '0.1.3', tamanho: 87654321 });
    expect(lerLatestYml('version: 0.2.0\n')).toEqual({ versao: '0.2.0', tamanho: 0 });
    expect(lerLatestYml('<html>404</html>')).toBeNull();
  });
});
