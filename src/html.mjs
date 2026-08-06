export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const sec = (id, title, body, cls = '') => ({ id, title, html: `<section class="sec ${cls}" id="${id}" aria-labelledby="${id}-h"><h2 id="${id}-h">${title}</h2><div class="sec-body">${body}</div></section>` });
const icons = {
  copy: '<svg class="i-copy" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 7V4.500A1.500 1.500 0 0 1 8.500 3h7A1.500 1.500 0 0 1 17 4.500v7a1.500 1.500 0 0 1-1.500 1.500H13M4.500 7h7A1.500 1.500 0 0 1 13 8.500v7a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 3 15.500v-7A1.500 1.500 0 0 1 4.500 7Z"/></svg>',
  ok: '<svg class="i-ok" viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.500 4 4 8-9"/></svg>',
};
export const copyBtn = (label = 'Copy') => `<button class="copy" type="button" data-copy><span class="swap">${icons.copy}${icons.ok}</span><span data-label>${label}</span></button>`;
export const code = (name, text, extra = '') => `<figure class="code"><figcaption><span>${name}</span>${extra}${copyBtn()}</figcaption><pre tabindex="0" aria-label="${name}"><code>${esc(text.trim())}</code></pre></figure>`;
export const table = (cap, head, rows) => `<div class="table" tabindex="0" role="region" aria-label="${cap}"><table role="table"><caption class="vh">${cap}</caption><thead role="rowgroup"><tr role="row">${head.map(h => `<th scope="col" role="columnheader">${h}</th>`).join('')}</tr></thead><tbody role="rowgroup">${rows.map(r => `<tr role="row">${r.map((c, i) => i ? `<td role="cell" data-l="${head[i]}">${c}</td>` : `<th scope="row" role="rowheader">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const steps = a => `<ol class="steps">${a.map(([t, d]) => `<li><strong>${t}</strong><p>${d}</p></li>`).join('')}</ol>`;
export const defs = a => `<dl class="defs">${a.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
export const more = a => `<div class="more">${a.map(([t, d]) => `<details><summary>${t}</summary><div>${d}</div></details>`).join('')}</div>`;
export const ticks = a => `<ul class="ticks">${a.map(t => `<li>${t}</li>`).join('')}</ul>`;
export const note = t => `<p class="note">${t}</p>`;
export const a = (url, t) => `<a href="${url}" target="_blank" rel="noopener">${t}</a>`;

// The reader's own list, from src/my-sources.mjs. Empty rows stay empty.
export const own = (cap, rows) => table(cap, ['Name', 'Link', 'Note'], rows.map(r => [esc(r.name) || '<span class="blank">Name</span>', /^https?:\/\//.test(r.link) ? a(esc(r.link).replace(/"/g, '&quot;'), esc(r.link.replace(/^https?:\/\/(www\.)?|\/$/g, ''))) : esc(r.link) || '<span class="blank">Link</span>', esc(r.note) || '<span class="blank">Note</span>']));
