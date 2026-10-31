import { describe, expect, it } from 'vitest';
import { ehAndroid, formatarTamanho, infoDoApp, lerVersaoDoApk } from '../../lib/app/android';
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
});
