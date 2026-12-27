import React, { useState } from 'react';

function SpoilerSpan({ text }: { text: string }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setRevealed((v) => !v);
      }}
      title={revealed ? 'Yashirish' : 'Ko‘rish uchun bosing'}
      className={`inline rounded px-1 py-0.5 text-left transition-all ${
        revealed
          ? 'bg-black/10 dark:bg-white/15'
          : 'bg-slate-600/80 text-transparent blur-[3px] select-none hover:bg-slate-500/80'
      }`}
    >
      {text}
    </button>
  );
}

function renderInlineTokens(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\|\|[^|]+\|\||\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s<]+|@[a-zA-Z0-9_]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${match.index}`;
    if (token.startsWith('||') && token.endsWith('||') && token.length > 4) {
      nodes.push(<SpoilerSpan key={key} text={token.slice(2, -2)} />);
    } else if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      nodes.push(
        <strong key={key} className="font-semibold">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-black/10 px-1.5 py-0.5 font-mono text-[0.88em] dark:bg-white/10"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      nodes.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-current/40 underline-offset-2 transition-opacity hover:opacity-80"
        >
          {token}
        </a>,
      );
    } else if (token.startsWith('@')) {
      nodes.push(
        <span key={key} className="font-medium text-[#0284C7] dark:text-[#5BC4F7]">
          {token}
        </span>,
      );
    } else {
      nodes.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export function MessageText({ text, isOwnBubble = false }: { text: string; isOwnBubble?: boolean }) {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-1.5 text-[14.5px] leading-[1.52] break-words whitespace-pre-wrap">
      {blocks.map((block, idx) => {
        if (block.startsWith('```') && block.endsWith('```') && block.length >= 6) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={`pre-${idx}`}
              className={`overflow-x-auto rounded-lg p-3 font-mono text-[12.5px] leading-relaxed ${
                isOwnBubble
                  ? 'bg-black/20 text-white'
                  : 'bg-slate-900/5 text-slate-800 dark:bg-black/35 dark:text-slate-200'
              }`}
            >
              <code>{inner}</code>
            </pre>
          );
        }
        return (
          <p key={`p-${idx}`} className="m-0">
            {renderInlineTokens(block, `t-${idx}`)}
          </p>
        );
      })}
    </div>
  );
}
