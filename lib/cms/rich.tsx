import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

/**
 * Egyszerű szövegjelölés a szerkeszthető szövegekben:
 *   **félkövér**   és   [link szövege](/cim)  vagy  [link](https://…)
 */
const TOKEN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function safeHref(href: string): string | null {
  const h = href.trim();
  if (h.startsWith('/') || h.startsWith('#')) return h;
  if (/^(https?:|mailto:|tel:)/i.test(h)) return h;
  return null;
}

export function inline(text: string, keyPrefix = 'r'): ReactNode {
  if (!text) return text;
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const key = `${keyPrefix}-${i++}`;
    if (m[1] !== undefined) {
      out.push(<strong key={key}>{inline(m[1], key)}</strong>);
    } else {
      const href = safeHref(m[3]);
      const label = inline(m[2], key);
      if (!href) out.push(<Fragment key={key}>{label}</Fragment>);
      else if (href.startsWith('/') || href.startsWith('#')) out.push(<Link key={key} href={href}>{label}</Link>);
      else
        out.push(
          <a key={key} href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {label}
          </a>
        );
    }
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.length === 1 ? out[0] : <>{out}</>;
}

/** Tagolt szöveg: üres sorral elválasztott bekezdések, „## ” címsor, „### ” alcím, „- ” listaelem. */
export function Markdown({ source }: { source: string }) {
  const blocks: ReactNode[] = [];
  const linesArr = source.replace(/\r\n/g, '\n').split('\n');
  let para: string[] = [];
  let list: string[] = [];
  let n = 0;
  const flushPara = () => {
    if (para.length) blocks.push(<p key={`p${n++}`}>{inline(para.join(' '), `p${n}`)}</p>);
    para = [];
  };
  const flushList = () => {
    if (list.length)
      blocks.push(
        <ul key={`u${n++}`}>
          {list.map((t, i) => (
            <li key={i}>{inline(t, `l${n}-${i}`)}</li>
          ))}
        </ul>
      );
    list = [];
  };
  for (const raw of linesArr) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      flushList();
    } else if (line.startsWith('### ')) {
      flushPara();
      flushList();
      blocks.push(<h3 key={`h${n++}`}>{inline(line.slice(4))}</h3>);
    } else if (line.startsWith('## ')) {
      flushPara();
      flushList();
      blocks.push(<h2 key={`h${n++}`}>{inline(line.slice(3))}</h2>);
    } else if (/^[-*•] /.test(line)) {
      flushPara();
      list.push(line.slice(2));
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return <>{blocks}</>;
}
