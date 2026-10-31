'use strict';

// Configuração do programa: onde está o painel, preferências do usuário (bandeja, iniciar com o Windows)
// e a leitura do `app-config.json` publicado pelo painel (versão mínima, URL do instalador).

const fs = require('node:fs');
const path = require('node:path');

const PAINEL_PADRAO = 'https://sintetica-painel-olive.vercel.app';
const PREFERENCIAS_PADRAO = { fecharVaiParaBandeja: true, avisouBandeja: false };

/** Ordem: argumento --url=, variável SINTETICA_PAINEL_URL, produção. Só aceita http(s). */
function origemDoPainel(argv, env) {
  const arg = (argv || []).find((a) => a.startsWith('--url='));
  const bruto = (arg && arg.slice(6)) || (env && env.SINTETICA_PAINEL_URL) || PAINEL_PADRAO;
  try {
    const u = new URL(bruto);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return PAINEL_PADRAO;
    return u.origin;
  } catch {
    return PAINEL_PADRAO;
  }
}

function lerPreferencias(pasta) {
  try {
    return { ...PREFERENCIAS_PADRAO, ...JSON.parse(fs.readFileSync(path.join(pasta, 'preferencias.json'), 'utf8')) };
  } catch {
    return { ...PREFERENCIAS_PADRAO };
  }
}

// Acrescenta uma linha ao registro.log, criando a pasta se ainda não existir (instalação nova, aberta pelo instalador).
function anexarRegistro(pasta, linha) {
  try {
    fs.mkdirSync(pasta, { recursive: true });
    fs.appendFileSync(path.join(pasta, 'registro.log'), linha);
    return true;
  } catch {
    return false;
  }
}

function gravarPreferencias(pasta, prefs) {
  try {
    fs.mkdirSync(pasta, { recursive: true });
    fs.writeFileSync(path.join(pasta, 'preferencias.json'), JSON.stringify(prefs));
  } catch {
    // sem disco: vale só nesta execução
  }
}

/** Compara versões "1.2.3": devolve -1, 0 ou 1. */
function compararVersoes(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}

module.exports = { PAINEL_PADRAO, origemDoPainel, lerPreferencias, anexarRegistro, gravarPreferencias, compararVersoes };
