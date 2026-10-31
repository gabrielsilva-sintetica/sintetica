// O painel grava voz (ditado do Vega e o gravador do Edwin): o microfone tem de estar liberado para o próprio painel.
// Com `microphone=()` o navegador recusa em silêncio, em qualquer máquina. Câmera e localização seguem bloqueadas.
import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';

describe('Permissions-Policy do painel', () => {
  it('libera o microfone só para o próprio painel e mantém câmera e localização bloqueadas', async () => {
    const regras = await nextConfig.headers!();
    const politica = regras.flatMap((r) => r.headers).find((h) => h.key === 'Permissions-Policy')?.value ?? '';
    expect(politica).toContain('microphone=(self)');
    expect(politica).toContain('camera=()');
    expect(politica).toContain('geolocation=()');
    expect(politica).not.toContain('microphone=()');
  });
});
