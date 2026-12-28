// Writing shown as it reads: each link a link that opens its page in the app, the rest as typed.
import { h } from './dom';
import { tokenize, type Target } from './links';

export function linkHref(target: Target): string {
  if (target.kind === 'date') return `#/day/${target.date}`;
  if (target.kind === 'passage') return `#/passage/${target.ref.book}/${target.ref.chapter}`;
  return `#/page/${encodeURIComponent(target.name)}`;
}

export function renderText(text: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  for (const token of tokenize(text)) {
    fragment.append(token.kind === 'text' ? token.text : h('a', { class: 'wl', href: linkHref(token.target) }, token.label));
  }
  return fragment;
}
