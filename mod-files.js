/* ============================================================
   mod-files.js · Biblioteca de casos (CRUD + importar/exportar)
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear, toast, confirm, modal, download, fmtDate, badge } = global.UI;

  function render(main) {
    const casos = global.Store.get().casos;

    const head = el('.page-head', {}, [
      el('div', {}, [
        el('h1', { text: 'Biblioteca de casos' }),
        el('.lead', { text: 'Administra los casos guardados: ábrelos, evalúalos, duplícalos o respáldalos en un archivo.' })
      ]),
      el('.spacer'),
      el('.btn-row', {}, [
        el('button.btn', { onClick: () => importDialog(main) }, [el('span.ic', { text: '📥' }), 'Importar']),
        el('button.btn', { onClick: exportAll, disabled: !casos.length }, [el('span.ic', { text: '📦' }), 'Exportar todo']),
        el('button.btn.btn-primary', { onClick: () => global.App.go('builder') }, [el('span.ic', { text: '🧩' }), 'Nuevo caso'])
      ])
    ]);

    let body;
    if (!casos.length) {
      body = el('.card', {}, [el('.empty', {}, [
        el('.e-ic', { text: '📚' }),
        el('h4', { text: 'Biblioteca vacía' }),
        el('p.muted', { text: 'Genera tu primer caso o importa un respaldo.' }),
        el('.btn-row.mt-2', { style: 'justify-content:center' }, [
          el('button.btn.btn-primary', { onClick: () => global.App.go('builder') }, 'Construir caso'),
          el('button.btn', { onClick: () => importDialog(main) }, 'Importar')
        ])
      ])]);
    } else {
      body = el('.card', {}, [el('div', { style: 'overflow:auto' }, [
        el('table.tbl', {}, [
          el('thead', {}, [el('tr', {}, [
            el('th', { text: 'Caso' }), el('th', { text: 'Eje' }), el('th', { text: 'Nivel' }),
            el('th', { text: 'Estado' }), el('th', { text: 'Creado' }), el('th', { text: 'Acciones' })
          ])]),
          el('tbody', {}, casos.map(c => row(c, main)))
        ])
      ])]);
    }

    clear(main).appendChild(el('.view', {}, [head, body]));
  }

  function row(c, main) {
    const evaluado = c.rubricaScores && Object.keys(c.rubricaScores).length;
    const s = evaluado ? global.Rubric.score(c) : null;
    return el('tr', {}, [
      el('td', {}, [el('strong', { text: c.titulo }), el('.small.muted', { text: c.meta.unidad })]),
      el('td', {}, [badge(c.meta.eje, 'blue')]),
      el('td', { text: c.meta.nivel }),
      el('td', {}, [evaluado ? badge(s.nivelGlobal.nombre + ' · ' + s.total + '/' + s.maxPts, s.nivelGlobal.kind) : badge('Sin evaluar')]),
      el('td.small.muted', { text: fmtDate(c.createdAt) }),
      el('td', {}, [el('.it-actions', {}, [
        el('button.btn.btn-sm', { title: 'Abrir', onClick: () => { global.Store.setCurrent(c.id); global.App.go('generator'); } }, 'Abrir'),
        el('button.btn.btn-sm', { title: 'Evaluar', onClick: () => { global.Store.setCurrent(c.id); global.App.go('rubric'); } }, '📊'),
        el('button.btn.btn-sm', { title: 'Exportar', onClick: () => { global.Store.setCurrent(c.id); global.App.go('export'); } }, '📤'),
        el('button.btn.btn-sm.btn-red', { title: 'Eliminar', onClick: () => del(c, main) }, '🗑')
      ])])
    ]);
  }

  function del(c, main) {
    confirm({ title: 'Eliminar caso', message: `¿Eliminar “${c.titulo}”? Esta acción no se puede deshacer.`, ok: 'Eliminar', danger: true })
      .then(ok => { if (ok) { global.Store.deleteCaso(c.id); toast('Caso eliminado'); render(main); } });
  }

  function exportAll() {
    download('casos-END-' + Date.now() + '.json', global.Store.exportAll(), 'application/json');
    toast('Respaldo descargado', 'ok');
  }

  function importDialog(main) {
    const input = el('input', { type: 'file', accept: '.json,application/json' });
    const replace = el('input', { type: 'radio', name: 'imp', value: 'merge', checked: true });
    const repl2 = el('input', { type: 'radio', name: 'imp', value: 'replace' });
    const m = modal({
      title: 'Importar casos',
      body: el('div', {}, [
        el('p.small.muted', { text: 'Selecciona un archivo JSON exportado previamente desde este simulador.' }),
        el('.field', {}, [el('label.label', { text: 'Archivo' }), input]),
        el('.field', {}, [
          el('label.label', { text: 'Modo' }),
          el('label.flex', { style: 'gap:8px;margin-bottom:6px' }, [replace, document.createTextNode(' Combinar con los casos existentes')]),
          el('label.flex', { style: 'gap:8px' }, [repl2, document.createTextNode(' Reemplazar toda la biblioteca')])
        ])
      ]),
      actions: [
        { label: 'Cancelar', onClick: c => c() },
        {
          label: 'Importar', kind: 'primary', onClick: (close) => {
            const f = input.files && input.files[0];
            if (!f) { toast('Selecciona un archivo', 'warn'); return; }
            const reader = new FileReader();
            reader.onload = () => {
              try {
                const mode = repl2.checked ? 'replace' : 'merge';
                const n = global.Store.importAll(reader.result, mode);
                toast('Importados ' + n + ' caso(s)', 'ok'); close(); render(main);
              } catch (e) { toast('Archivo inválido', 'bad'); }
            };
            reader.readAsText(f);
          }
        }
      ]
    });
    return m;
  }

  (global.MODULES = global.MODULES || []).push({ id: 'files', label: 'Biblioteca', icon: '📚', render });
})(window);
