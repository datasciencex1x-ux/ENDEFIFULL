/* ============================================================
   ui.js · Utilidades de interfaz (DOM, toasts, modales, helpers)
   ============================================================ */
(function (global) {
  'use strict';

  /* Crea elementos: el('div.clase#id', {attrs}, [hijos|texto]) */
  function el(spec, attrs, children) {
    let tag = 'div', id = null; const cls = [];
    spec.replace(/([.#]?[^.#]+)/g, (m) => {
      if (m[0] === '.') cls.push(m.slice(1));
      else if (m[0] === '#') id = m.slice(1);
      else tag = m;
    });
    const node = document.createElement(tag);
    if (id) node.id = id;
    if (cls.length) node.className = cls.join(' ');
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null) continue;
      if (k === 'html') node.innerHTML = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'dataset') for (const d in v) node.dataset[d] = v[d];
      else if (k in node && k !== 'list') { try { node[k] = v; } catch (e) { node.setAttribute(k, v); } }
      else node.setAttribute(k, v);
    }
    appendChildren(node, children);
    return node;
  }
  function appendChildren(node, children) {
    if (children == null) return;
    (Array.isArray(children) ? children : [children]).forEach(ch => {
      if (ch == null || ch === false) return;
      node.appendChild(typeof ch === 'string' || typeof ch === 'number'
        ? document.createTextNode(String(ch)) : ch);
    });
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); return node; }
  function frag(children) { const f = document.createDocumentFragment(); appendChildren(f, children); return f; }

  /* Escapa texto para inyección segura en HTML */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Toasts */
  let toastWrap;
  function toast(msg, type) {
    if (!toastWrap) { toastWrap = el('.toast-wrap.no-print'); document.body.appendChild(toastWrap); }
    const ic = type === 'ok' ? '✓' : type === 'bad' ? '✕' : type === 'warn' ? '!' : 'ℹ';
    const t = el('.toast' + (type ? '.' + type : ''), {}, [el('span', { text: ic }), el('span', { text: msg })]);
    toastWrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(20px)'; setTimeout(() => t.remove(), 250); }, 2600);
  }

  /* Modal genérico. opts: {title, body(Node), actions:[{label,kind,onClick(close)}]} */
  function modal(opts) {
    const back = el('.modal-back.no-print', {
      onClick: (e) => { if (e.target === back) close(); }
    });
    function close() { back.style.opacity = '0'; setTimeout(() => back.remove(), 180); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);

    const actions = (opts.actions || []).map(a =>
      el('button.btn' + (a.kind ? '.btn-' + a.kind : ''), { onClick: () => a.onClick ? a.onClick(close) : close() }, a.label)
    );
    const m = el('.modal', {}, [
      el('.modal-head', {}, [
        el('h3', { text: opts.title || '' }),
        el('button.x', { onClick: close, title: 'Cerrar', text: '✕' })
      ]),
      el('.modal-body', {}, opts.body),
      actions.length ? el('.modal-foot', {}, actions) : null
    ]);
    back.appendChild(m);
    document.body.appendChild(back);
    return { close, node: m };
  }

  function confirm(opts) {
    return new Promise(resolve => {
      modal({
        title: opts.title || 'Confirmar',
        body: el('p', { text: opts.message || '' }),
        actions: [
          { label: opts.cancel || 'Cancelar', onClick: (c) => { c(); resolve(false); } },
          { label: opts.ok || 'Aceptar', kind: opts.danger ? 'red' : 'primary', onClick: (c) => { c(); resolve(true); } }
        ]
      });
    });
  }

  /* Descargar contenido como archivo */
  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: filename });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    const ta = el('textarea', { value: text }); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove(); return ok;
  }

  function fmtDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ' · ' + d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return iso; }
  }

  function badge(text, kind) { return el('span.badge' + (kind ? '.' + kind : ''), { text }); }

  global.UI = { el, clear, frag, esc, toast, modal, confirm, download, copy, fmtDate, badge, appendChildren };
})(window);
