'use client';

import React, { useState } from 'react';
import m from './markdown.module.css';

/**
 * Escapa caracteres HTML perigosos para prevenir injeção XSS
 */
export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Valida se uma URL é segura para navegação (apenas http, https, mailto ou fragmento)
 */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('mailto:') || trimmed.startsWith('#')) {
    return true;
  }
  return false;
}

interface SafeMarkdownProps {
  content: string;
  className?: string;
}

// ---------------------------------------------------------------- blocos
export interface ItemDeLista {
  nivel: number;
  texto: string;
  ordenada: boolean;
}

export type Bloco =
  | { tipo: 'titulo'; nivel: 1 | 2 | 3 | 4; texto: string }
  | { tipo: 'divisor' }
  | { tipo: 'paragrafo'; linhas: string[] }
  | { tipo: 'lista'; ordenada: boolean; itens: ItemDeLista[] }
  | { tipo: 'citacao'; linhas: string[] }
  | { tipo: 'tabela'; cabecalho: string[]; linhas: string[][] };

const reTitulo = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const reDivisor = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;
const reItem = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const reCitacao = /^\s*(&gt;|>)\s?(.*)$/;
const reSeparadorDeTabela = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

const celulasDa = (linha: string): string[] => {
  const t = linha.trim().replace(/^\|/, '').replace(/\|$/, '');
  return t.split('|').map((x) => x.trim());
};

const ehInicioDeTabela = (linhas: string[], i: number) => linhas[i]!.includes('|') && i + 1 < linhas.length && reSeparadorDeTabela.test(linhas[i + 1]!) && linhas[i + 1]!.includes('-');

/** Quebra um trecho de texto (sem código cercado) em blocos. Exportado para teste. */
export function blocosDoTexto(texto: string): Bloco[] {
  const linhas = texto.replace(/\r\n?/g, '\n').split('\n');
  const blocos: Bloco[] = [];
  let i = 0;
  while (i < linhas.length) {
    const linha = linhas[i]!;
    if (!linha.trim()) {
      i++;
      continue;
    }
    const t = reTitulo.exec(linha);
    if (t) {
      blocos.push({ tipo: 'titulo', nivel: Math.min(t[1]!.length, 4) as 1 | 2 | 3 | 4, texto: t[2]! });
      i++;
      continue;
    }
    if (reDivisor.test(linha) && !reItem.test(linha)) {
      blocos.push({ tipo: 'divisor' });
      i++;
      continue;
    }
    if (ehInicioDeTabela(linhas, i)) {
      const cabecalho = celulasDa(linha);
      const corpo: string[][] = [];
      i += 2;
      while (i < linhas.length && linhas[i]!.trim() && linhas[i]!.includes('|')) {
        corpo.push(celulasDa(linhas[i]!));
        i++;
      }
      blocos.push({ tipo: 'tabela', cabecalho, linhas: corpo });
      continue;
    }
    if (reItem.test(linha)) {
      const primeiro = reItem.exec(linha)!;
      const ordenada = /\d/.test(primeiro[2]!);
      const itens: ItemDeLista[] = [];
      while (i < linhas.length) {
        const it = reItem.exec(linhas[i]!);
        // item aninhado (indentado) entra na mesma lista mesmo trocando de tipo (passo numerado com marcadores dentro)
        if (it && (/\d/.test(it[2]!) === ordenada || it[1]!.length >= 2)) {
          itens.push({ nivel: Math.min(Math.floor(it[1]!.replace(/\t/g, '  ').length / 2), 3), texto: it[3]!, ordenada: /\d/.test(it[2]!) });
          i++;
        } else if (it) {
          break;
        } else if (linhas[i]!.trim() && /^\s{2,}\S/.test(linhas[i]!) && itens.length) {
          // continuação indentada do item anterior
          itens[itens.length - 1]!.texto += `\n${linhas[i]!.trim()}`;
          i++;
        } else {
          break;
        }
      }
      blocos.push({ tipo: 'lista', ordenada, itens });
      continue;
    }
    if (reCitacao.test(linha)) {
      const q: string[] = [];
      while (i < linhas.length && reCitacao.test(linhas[i]!)) {
        q.push(reCitacao.exec(linhas[i]!)![2]!);
        i++;
      }
      blocos.push({ tipo: 'citacao', linhas: q });
      continue;
    }
    // parágrafo: linhas seguidas até uma linha em branco ou um bloco novo; a quebra de linha simples é preservada
    const p: string[] = [];
    while (
      i < linhas.length &&
      linhas[i]!.trim() &&
      !reTitulo.test(linhas[i]!) &&
      !(reDivisor.test(linhas[i]!) && !reItem.test(linhas[i]!)) &&
      !reItem.test(linhas[i]!) &&
      !reCitacao.test(linhas[i]!) &&
      !ehInicioDeTabela(linhas, i)
    ) {
      p.push(linhas[i]!.trim());
      i++;
    }
    if (p.length) blocos.push({ tipo: 'paragrafo', linhas: p });
    else i++;
  }
  return blocos;
}

/** Mensagem curta (uma ou duas frases, sem estrutura): ganha corpo um pouco maior. Exportado para teste. */
export function ehMensagemCurta(content: string): boolean {
  const t = content.trim();
  return t.length > 0 && t.length <= 160 && !t.includes('\n') && !t.includes('```');
}

/**
 * Renderizador de Markdown Seguro
 * Invariante B1: Nenhum HTML bruto é interpretado; todo payload hostil é sanitizado/escapado.
 * Links externos sempre usam rel="noopener noreferrer" e target="_blank".
 * Entende: parágrafos (com quebra de linha), títulos, listas (com e sem número), citações, tabelas, divisores,
 * código em bloco e em linha, negrito, itálico e links.
 */
export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ content, className }) => {
  if (!content) return null;

  const parts: React.ReactNode[] = [];
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index);
    if (textBefore) parts.push(<React.Fragment key={`text-${lastIndex}`}>{renderBlocos(blocosDoTexto(textBefore), `text-${lastIndex}`)}</React.Fragment>);
    parts.push(<CodeBlock key={`code-${match.index}`} language={match[1] || 'plaintext'} code={match[2]!} />);
    lastIndex = match.index + match[0].length;
  }

  const textAfter = content.substring(lastIndex);
  if (textAfter) parts.push(<React.Fragment key={`text-${lastIndex}`}>{renderBlocos(blocosDoTexto(textAfter), `text-${lastIndex}`)}</React.Fragment>);

  return (
    <div className={[m.texto, ehMensagemCurta(content) ? m.curta : '', className].filter(Boolean).join(' ')} data-testid="safe-markdown-container">
      {parts}
    </div>
  );
};

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={m.bloco}>
      <div className={m.blocoTopo}>
        <span>{language}</span>
        <button type="button" onClick={handleCopy} aria-label="Copiar código" className={`${m.blocoCopiar} ${copied ? m.blocoCopiado : ''}`}>
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
      </div>
      <pre tabIndex={0} aria-label="Bloco de código rolável" className={m.blocoCodigo}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

const NIVEL_DE_TITULO = { 1: m.h1, 2: m.h2, 3: m.h3, 4: m.h4 } as const;

function comQuebras(linhas: string[], chave: string): React.ReactNode[] {
  return linhas.flatMap((l, i) => (i === 0 ? [renderInline(l, `${chave}-${i}`)] : [<br key={`${chave}-br-${i}`} />, renderInline(l, `${chave}-${i}`)]));
}

/** Lista com aninhamento: os itens mais fundos que vêm logo depois abrem uma lista dentro do item anterior. */
function renderLista(itens: ItemDeLista[], de: number, chave: string): React.ReactNode {
  const base = itens[de]!.nivel;
  const ordenada = itens[de]!.ordenada;
  const Tag = ordenada ? 'ol' : 'ul';
  const lis: React.ReactNode[] = [];
  let i = de;
  while (i < itens.length && itens[i]!.nivel >= base) {
    const item = itens[i]!;
    if (item.nivel > base) {
      i++;
      continue;
    }
    const temFilhos = i + 1 < itens.length && itens[i + 1]!.nivel > base;
    lis.push(
      <li key={`${chave}-${i}`}>
        {comQuebras(item.texto.split('\n'), `${chave}-${i}`)}
        {temFilhos ? renderLista(itens, i + 1, `${chave}-${i}`) : null}
      </li>,
    );
    i++;
    while (i < itens.length && itens[i]!.nivel > base) i++;
  }
  return (
    <Tag key={chave} className={base === 0 ? m.lista : m.listaFilha} style={{ listStyleType: ordenada ? 'decimal' : base === 0 ? 'disc' : 'circle' }}>
      {lis}
    </Tag>
  );
}

function renderBlocos(blocos: Bloco[], chave: string): React.ReactNode {
  return blocos.map((b, i) => {
    const k = `${chave}-b${i}`;
    switch (b.tipo) {
      case 'titulo': {
        const Tag = (b.nivel === 1 ? 'h3' : b.nivel === 2 ? 'h4' : 'h5') as 'h3' | 'h4' | 'h5';
        return (
          <Tag key={k} className={`${m.titulo} ${NIVEL_DE_TITULO[b.nivel]}`}>
            {renderInline(b.texto, k)}
          </Tag>
        );
      }
      case 'divisor':
        return <hr key={k} className={m.divisor} />;
      case 'lista':
        return <React.Fragment key={k}>{renderLista(b.itens, 0, k)}</React.Fragment>;
      case 'citacao':
        return (
          <blockquote key={k} className={m.citacao}>
            {comQuebras(b.linhas, k)}
          </blockquote>
        );
      case 'tabela':
        return (
          <div key={k} className={m.tabelaCaixa} role="region" aria-label="Tabela" tabIndex={0}>
            <table className={m.tabela}>
              <thead>
                <tr>
                  {b.cabecalho.map((h, j) => (
                    <th key={`${k}-h${j}`} scope="col">
                      {renderInline(h, `${k}-h${j}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.linhas.map((row, r) => (
                  <tr key={`${k}-r${r}`}>
                    {row.map((cel, j) => (
                      <td key={`${k}-r${r}c${j}`}>{renderInline(cel, `${k}-r${r}c${j}`)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      default:
        return (
          <p key={k} className={m.paragrafo}>
            {comQuebras(b.linhas, k)}
          </p>
        );
    }
  });
}

/**
 * Renderiza inline: bold (**), italic (*), code (`), links [text](url)
 * E garante que qualquer tag HTML seja exibida como texto simples puro.
 */
function renderInline(text: string, chave: string): React.ReactNode {
  const result: React.ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let n = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) result.push(<React.Fragment key={`${chave}-p${n++}`}>{text.substring(lastIndex, match.index)}</React.Fragment>);

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      result.push(
        <code key={`${chave}-c${n++}`} className={m.codigoInline}>
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      result.push(
        <strong key={`${chave}-b${n++}`} className={m.negrito}>
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      result.push(<em key={`${chave}-i${n++}`}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch && isSafeUrl(linkMatch[2]!)) {
        result.push(
          <a key={`${chave}-l${n++}`} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" className={m.link}>
            {linkMatch[1]}
          </a>,
        );
      } else if (linkMatch) {
        // URL não segura (ex: javascript:) renderizada apenas como texto seguro
        result.push(<span key={`${chave}-u${n++}`}>{linkMatch[1]}</span>);
      } else {
        result.push(<React.Fragment key={`${chave}-t${n++}`}>{token}</React.Fragment>);
      }
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) result.push(<React.Fragment key={`${chave}-p${n++}`}>{text.substring(lastIndex)}</React.Fragment>);
  return result;
}
