'use client';

import React, { useState } from 'react';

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

/**
 * Renderizador de Markdown Seguro
 * Invariante B1: Nenhum HTML bruto é interpretado; todo payload hostil é sanitizado/escapado.
 * Links externos sempre usam rel="noopener noreferrer" e target="_blank".
 */
export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ content, className }) => {
  // Se o conteúdo estiver vazio
  if (!content) return null;

  // Quebra por blocos de código cercados (fenced code blocks ```...```)
  const parts: React.ReactNode[] = [];
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index);
    if (textBefore) {
      parts.push(renderTextAndParagraphs(textBefore, `text-${lastIndex}`));
    }

    const language = match[1] || 'plaintext';
    const codeContent = match[2];
    parts.push(
      <CodeBlock key={`code-${match.index}`} language={language} code={codeContent} />
    );

    lastIndex = match.index + match[0].length;
  }

  const textAfter = content.substring(lastIndex);
  if (textAfter) {
    parts.push(renderTextAndParagraphs(textAfter, `text-${lastIndex}`));
  }

  return (
    <div
      className={className}
      data-testid="safe-markdown-container"
      style={{
        lineHeight: 1.6,
        fontSize: 'var(--step-0, 14px)',
        color: 'var(--text-soft, #c9c9d1)',
        wordBreak: 'break-word',
      }}
    >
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
    <div
      style={{
        margin: 'var(--pad-sm, 13px) 0',
        borderRadius: 'var(--radius-sm, 10px)',
        border: '1px solid var(--border-color, rgba(255,255,255,.08))',
        backgroundColor: 'var(--bg-main, #000000)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '6px 12px',
          borderBottom: '1px solid var(--border-color, rgba(255,255,255,.08))',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          fontSize: '11px',
          fontFamily: 'var(--font-mono, monospace)',
          color: 'var(--text-muted, #8e8e93)',
        }}
      >
        <span>{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copiar código"
          style={{
            background: 'none',
            border: 'none',
            color: copied ? 'var(--ok, #34d399)' : 'var(--text-muted, #8e8e93)',
            cursor: 'pointer',
            fontSize: '11px',
            padding: '2px 6px',
            borderRadius: '4px',
            fontFamily: 'var(--font-mono, monospace)',
          }}
        >
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
      </div>
      <pre
        tabIndex={0}
        aria-label="Bloco de código rolável"
        style={{
          margin: 0,
          padding: '12px',
          overflowX: 'auto',
          fontFamily: 'var(--font-mono, monospace)',
          fontSize: '12px',
          lineHeight: 1.5,
          color: 'var(--text-primary, #fff)',
        }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderTextAndParagraphs(rawText: string, keyPrefix: string): React.ReactNode {
  // Quebra por linhas duplas para parágrafos
  const paragraphs = rawText.split(/\n\n+/);

  return (
    <React.Fragment key={keyPrefix}>
      {paragraphs.map((para, pIdx) => {
        const trimmed = para.trim();
        if (!trimmed) return null;

        // Se for lista com traço
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const items = trimmed.split(/\n[-*]\s+/).filter(Boolean);
          return (
            <ul
              key={`${keyPrefix}-p-${pIdx}`}
              style={{
                margin: '8px 0',
                paddingLeft: '20px',
                listStyleType: 'disc',
              }}
            >
              {items.map((item, iIdx) => (
                <li key={`${keyPrefix}-li-${pIdx}-${iIdx}`} style={{ marginBottom: '4px' }}>
                  {renderInlineFormatting(item)}
                </li>
              ))}
            </ul>
          );
        }

        // Se for citação (> quote)
        if (trimmed.startsWith('&gt; ') || trimmed.startsWith('> ')) {
          const quoteText = trimmed.replace(/^(&gt;|>)\s+/, '');
          return (
            <blockquote
              key={`${keyPrefix}-bq-${pIdx}`}
              style={{
                margin: '8px 0',
                padding: '6px 14px',
                borderLeft: '3px solid var(--accent-glow, #a855f7)',
                backgroundColor: 'rgba(168, 85, 247, 0.05)',
                color: 'var(--text-soft, #c9c9d1)',
                fontStyle: 'italic',
                borderRadius: '0 6px 6px 0',
              }}
            >
              {renderInlineFormatting(quoteText)}
            </blockquote>
          );
        }

        return (
          <p
            key={`${keyPrefix}-p-${pIdx}`}
            style={{
              margin: '6px 0',
              color: 'var(--text-soft, #c9c9d1)',
            }}
          >
            {renderInlineFormatting(trimmed)}
          </p>
        );
      })}
    </React.Fragment>
  );
}

/**
 * Renderiza inline: bold (**), italic (*), code (`), links [text](url)
 * E garante que qualquer tag HTML seja exibida como texto simples puro.
 */
function renderInlineFormatting(text: string): React.ReactNode[] {
  const result: React.ReactNode[] = [];
  // Tokeniza por:
  // 1. `inline code`
  // 2. **bold**
  // 3. *italic*
  // 4. [text](url)
  // 5. texto puro (sempre sanitizado)
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  let partCounter = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plain = text.substring(lastIndex, match.index);
      result.push(<React.Fragment key={`plain-${partCounter++}`}>{plain}</React.Fragment>);
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      const code = token.slice(1, -1);
      result.push(
        <code
          key={`code-${partCounter++}`}
          style={{
            fontFamily: 'var(--font-mono, monospace)',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            padding: '2px 5px',
            borderRadius: '4px',
            fontSize: '0.88em',
            color: 'var(--accent-hi, #c084fc)',
          }}
        >
          {code}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const boldText = token.slice(2, -2);
      result.push(
        <strong key={`bold-${partCounter++}`} style={{ color: 'var(--text-primary, #fff)', fontWeight: 600 }}>
          {boldText}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      const italicText = token.slice(1, -1);
      result.push(
        <em key={`italic-${partCounter++}`} style={{ fontStyle: 'italic' }}>
          {italicText}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const linkText = linkMatch[1];
        const linkUrl = linkMatch[2];
        if (isSafeUrl(linkUrl)) {
          result.push(
            <a
              key={`link-${partCounter++}`}
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: 'var(--accent-hi, #c084fc)',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              {linkText}
            </a>
          );
        } else {
          // URL não segura (ex: javascript:) renderizada apenas como texto seguro
          result.push(<span key={`unsafe-${partCounter++}`}>{linkText}</span>);
        }
      } else {
        result.push(<React.Fragment key={`token-${partCounter++}`}>{token}</React.Fragment>);
      }
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    result.push(
      <React.Fragment key={`plain-${partCounter++}`}>
        {text.substring(lastIndex)}
      </React.Fragment>
    );
  }

  return result;
}
