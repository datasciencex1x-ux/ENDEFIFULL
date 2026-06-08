/* ============================================================
   app.js · Orquestador: header, navegación, enrutamiento por hash
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear } = global.UI;
  const D = global.DATA;
  const modules = global.MODULES || [];
  const byId = {};
  modules.forEach(m => { byId[m.id] = m; });

  let currentCleanup = null;
  let currentId = null;

  const headerEl = document.getElementById('app-header');
  const mainEl = document.getElementById('app-main');

  function buildHeader() {
    const nav = el('nav.hd-nav', { id: 'hd-nav' }, modules.map(m =>
      el('button.hd-tab', {
        dataset: { tab: m.id },
        onClick: () => { go(m.id); closeNav(); }
      }, [el('span.ic', { text: m.icon }), m.label])
    ));

    const gear = el('button.hd-tab', { title: 'Configuración', onClick: openSettings }, [el('span.ic', { text: '⚙️' })]);
    const burger = el('button.hd-burger', {
      title: 'Menú', text: '☰',
      onClick: () => nav.classList.toggle('open')
    });

    clear(headerEl).appendChild(el('.hd-inner', {}, [
      el('.hd-brand', {}, [
        el('.hd-logo', { text: 'EFI' }),
        el('.hd-titles', {}, [
          el('.hd-title', { text: D.APP.name + (D.APP.subtitle ? ' · ' + D.APP.subtitle : '') }),
          el('.hd-sub', { text: D.APP.org + ' · ' + D.APP.institution })
        ])
      ]),
      nav, gear, burger
    ]));
  }

  function openSettings() {
    const s = global.Store.get().settings;
    const docente = el('input.input', { value: s.docente || '', placeholder: 'Nombre del/la docente' });
    const pie = el('input.input', { value: s.institucionPie || '', placeholder: 'Pie institucional del documento' });
    global.UI.modal({
      title: 'Configuración',
      body: el('div', {}, [
        el('.field', {}, [el('label.label', { text: 'Docente' }), docente]),
        el('.field', {}, [el('label.label', { text: 'Pie institucional (aparece en los documentos)' }), pie]),
        el('.divider'),
        el('p.small.muted', { text: 'Los datos y casos se guardan localmente en este navegador. Usa la Biblioteca para respaldar o restaurar.' }),
        el('button.btn.btn-sm.btn-red.mt-2', {
          onClick: () => global.UI.confirm({ title: 'Borrar todo', message: 'Esto eliminará casos, catálogo propio y configuración de este navegador. ¿Continuar?', ok: 'Borrar todo', danger: true })
            .then(ok => { if (ok) { global.Store.resetAll(); location.hash = '#dashboard'; go('dashboard'); global.UI.toast('Datos restablecidos'); } })
        }, '🗑 Borrar todos los datos')
      ]),
      actions: [
        { label: 'Cancelar', onClick: c => c() },
        { label: 'Guardar', kind: 'primary', onClick: (c) => { global.Store.setSettings({ docente: docente.value.trim(), institucionPie: pie.value.trim() || `${D.APP.org} · ${D.APP.institution}` }); c(); global.UI.toast('Configuración guardada', 'ok'); } }
      ]
    });
  }
  function closeNav() { const n = document.getElementById('hd-nav'); if (n) n.classList.remove('open'); }

  function setActive(id) {
    document.querySelectorAll('.hd-tab').forEach(t =>
      t.classList.toggle('is-active', t.dataset.tab === id));
  }

  function go(id, payload) {
    if (!byId[id]) id = modules[0].id;
    if (currentCleanup) { try { currentCleanup(); } catch (e) {} currentCleanup = null; }
    currentId = id;
    if (location.hash !== '#' + id) {
      // evita doble render desde hashchange
      history.replaceState(null, '', '#' + id);
    }
    setActive(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const ret = byId[id].render(mainEl, payload);
    if (typeof ret === 'function') currentCleanup = ret;
  }

  function onHash() {
    const id = (location.hash || '').replace('#', '') || modules[0].id;
    if (id !== currentId) go(id);
  }

  function init() {
    if (!modules.length) {
      mainEl.innerHTML = '<p style="padding:40px;text-align:center">No se cargaron los módulos.</p>';
      return;
    }
    buildHeader();
    window.addEventListener('hashchange', onHash);
    const start = (location.hash || '').replace('#', '');
    go(byId[start] ? start : modules[0].id);
    console.info(`%c${D.APP.name} ${D.APP.version}`, 'color:#003a70;font-weight:bold', '· listo');
  }

  global.App = { go, init, modules: byId };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
