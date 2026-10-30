// Logo de cada ferramenta da frota do Grok (D1): a marca de verdade (Claude, ChatGPT, Gemini, Grok, Cursor, Colab,
// Antigravity) no lugar do nome da ferramenta. Logos coloridos vão como imagem; os de uma cor só (OpenAI, Grok,
// Cursor) vão por máscara e pegam a cor do texto. Sem marca (terminal, VM de outro provedor, Vega), o ícone desenhado.
import React from 'react';
import { Icone } from './IconeDoAgente';
import estilos from './vega-no-painel.module.css';

interface Marca {
  arquivo: string;
  colorido: boolean;
  nome: string;
}

const MARCAS: Record<string, Marca> = {
  claude_code: { arquivo: 'claudecode-color', colorido: true, nome: 'Claude Code' },
  claude_web: { arquivo: 'claude-color', colorido: true, nome: 'Claude' },
  gpt: { arquivo: 'openai', colorido: false, nome: 'ChatGPT' },
  chatgpt_web: { arquivo: 'openai', colorido: false, nome: 'ChatGPT' },
  gemini_web: { arquivo: 'gemini-color', colorido: true, nome: 'Gemini' },
  grok_bot: { arquivo: 'grok', colorido: false, nome: 'Grok' },
  grok_web: { arquivo: 'grok', colorido: false, nome: 'Grok' },
  deepseek_web: { arquivo: 'deepseek-color', colorido: true, nome: 'DeepSeek' },
  cursor_cloud: { arquivo: 'cursor', colorido: false, nome: 'Cursor' },
  origin_web: { arquivo: 'cursor', colorido: false, nome: 'Origin' },
  colab: { arquivo: 'colab-color', colorido: true, nome: 'Google Colab' },
  antigravity: { arquivo: 'antigravity-color', colorido: true, nome: 'Antigravity' },
};

const DESENHADOS: Record<string, string> = {
  cloud_vm: 'vm',
  terminal: 'terminal',
  panel_agent: 'painel-agent',
  sim_studio: 'sim-studio',
};

/** A marca do tipo (com o provedor, para a VM do Google); `null` = sem marca, vai o ícone desenhado. */
/** Marca pelo provedor (workers e indústrias candidatos vêm com tipo `other` ou `cloud_vm` e o provedor deles). */
const POR_PROVEDOR: Record<string, Marca> = {
  moonshot: { arquivo: 'kimi-color', colorido: true, nome: 'Kimi' },
  alibaba: { arquivo: 'qwen-color', colorido: true, nome: 'Qwen' },
  zhipu: { arquivo: 'zhipu-color', colorido: true, nome: 'GLM (Z.ai)' },
  bytedance: { arquivo: 'doubao-color', colorido: true, nome: 'Doubao' },
  github: { arquivo: 'github', colorido: false, nome: 'GitHub Codespaces' },
  kaggle: { arquivo: 'kaggle', colorido: false, nome: 'Kaggle' },
  lightning: { arquivo: 'lightningai', colorido: true, nome: 'Lightning AI' },
  modal: { arquivo: 'modal', colorido: false, nome: 'Modal' },
};

export function marcaDoAgente(tipo: string, provedor?: string | null): Marca | null {
  if (tipo === 'cloud_vm' && provedor === 'google') return { arquivo: 'googlecloud-color', colorido: true, nome: 'Google Cloud' };
  if (provedor === 'deepseek') return MARCAS.deepseek_web!;
  if (provedor && POR_PROVEDOR[provedor]) return POR_PROVEDOR[provedor]!;
  return MARCAS[tipo] ?? null;
}

export function LogoDoAgente({ tipo, provedor, tamanho = 18, className }: { tipo: string; provedor?: string | null; tamanho?: number; className?: string }) {
  const marca = marcaDoAgente(tipo, provedor);
  if (!marca) return <Icone arquivo={DESENHADOS[tipo] ?? 'navegador'} tamanho={tamanho} className={className} />;
  if (marca.colorido) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/painel/logos/${marca.arquivo}.svg`} alt="" aria-hidden="true" width={tamanho} height={tamanho} className={className} data-logo={marca.arquivo} draggable={false} />
    );
  }
  const url = `url(/painel/logos/${marca.arquivo}.svg)`;
  return (
    <span
      aria-hidden="true"
      data-logo={marca.arquivo}
      className={className ? `${estilos.icone} ${className}` : estilos.icone}
      style={{ width: tamanho, height: tamanho, WebkitMaskImage: url, maskImage: url }}
    />
  );
}
