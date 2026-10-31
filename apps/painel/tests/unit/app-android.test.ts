import { describe, expect, it } from 'vitest';
import { ehAndroid, formatarTamanho, infoDoApp, lerVersaoDoApk } from '../../lib/app/android';
import { lerLatestYml } from '../../lib/app/distribuicao';
import { caminhoDeInstalacao } from '../../lib/pwa/instalacao';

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
  it('lê versão e tamanho do latest.yml do Windows', () => {
    const yml = "version: 0.1.3\nfiles:\n  - url: Painel-A2A-Setup.exe\n    sha512: abc==\n    size: 87654321\npath: Painel-A2A-Setup.exe\nsha512: abc==\nreleaseDate: '2026-10-31T10:00:00.000Z'\n";
    expect(lerLatestYml(yml)).toEqual({ versao: '0.1.3', tamanho: 87654321 });
    expect(lerLatestYml('version: 0.2.0\n')).toEqual({ versao: '0.2.0', tamanho: 0 });
    expect(lerLatestYml('<html>404</html>')).toBeNull();
  });
});
