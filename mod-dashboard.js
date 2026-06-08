/* ============================================================
   mod-dashboard.js · Vista de inicio / panel
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear, badge } = global.UI;
  const D = global.DATA;

  function render(main) {
    const st = global.Store.get();
    const casos = st.casos;
    const evaluados = casos.filter(c => c.rubricaScores && Object.keys(c.rubricaScores).length).length;
    const ejesUsados = new Set(casos.map(c => (c.seleccion && c.seleccion.eje) || '')).size;
    const cat = st.catalogo || { unidades: [], estPed: [], estDisc: [] };
    const propios = (cat.unidades.length + cat.estPed.length + cat.estDisc.length);

    const view = el('.view', {}, [
      el('div', {}, [
        el('.kicker', { text: D.APP.org + ' · ' + D.APP.institution }),
        el('.page-head', {}, [
          el('div', {}, [
            el('h1', { text: 'Panel del simulador' }),
            el('.lead', { text: 'Genere, evalúe y exporte casos de reflexión pedagógica tipo Evaluación Nacional Diagnóstica (END) para la formación inicial docente en Educación Física y Salud.' })
          ]),
          el('.spacer'),
          el('button.btn.btn-primary.btn-lg', { onClick: () => global.App.go('builder') }, [
            el('span.ic', { text: '🧩' }), 'Construir nuevo caso'
          ])
        ])
      ]),

      // Stats
      el('.grid.grid-4', {}, [
        stat('📁', casos.length, 'Casos creados', ''),
        stat('✅', evaluados, 'Casos evaluados', 'green'),
        stat('🎯', ejesUsados, 'Ejes abordados', 'gold'),
        stat('➕', propios, 'Elementos propios', 'red')
      ]),

      el('.grid.grid-sidebar.mt-3', {}, [
        // Acciones rápidas + info
        el('div', {}, [
          el('.card', {}, [
            el('.card-head', {}, [el('.ch-ic', { text: '⚡' }), el('h3', { text: 'Acciones rápidas' })]),
            el('.card-pad', {}, [
              el('.list', {}, [
                quick('🧩', 'Construir caso', 'Elige unidad, contenidos y estándares', () => global.App.go('builder')),
                quick('📚', 'Catálogo curricular', 'Agrega unidades y estándares propios', () => global.App.go('catalog')),
                quick('📊', 'Evaluar con rúbrica END', 'Aplica la rúbrica de la END', () => global.App.go('rubric')),
                quick('📤', 'Exportar / Imprimir', 'PDF, HTML, texto o JSON', () => global.App.go('export'))
              ])
            ])
          ]),
          el('.card.mt-2', {}, [
            el('.card-head', {}, [el('.ch-ic', { text: 'ℹ️' }), el('h3', { text: 'Sobre la END' })]),
            el('.card-pad', {}, [
              el('p.small.muted', { html: 'La <b>Evaluación Nacional Diagnóstica</b> evalúa competencias de la formación inicial docente. Este simulador modela su componente de <b>reflexión pedagógica basada en casos</b>, alineado a las Bases Curriculares de Educación Física y Salud.' })
            ])
          ])
        ]),

        // Casos recientes
        el('.card', {}, [
          el('.card-head', {}, [
            el('.ch-ic', { text: '🕑' }), el('h3', { text: 'Casos recientes' }),
            casos.length ? badge(casos.length + ' en biblioteca', 'blue') : null
          ]),
          el('.card-pad', {}, [
            casos.length ? el('.list', {}, casos.slice(0, 6).map(recentItem))
              : el('.empty', {}, [
                el('.e-ic', { text: '📭' }),
                el('h4', { text: 'Aún no hay casos' }),
                el('p.muted', { text: 'Genera tu primer caso para comenzar.' }),
                el('button.btn.btn-primary.mt-2', { onClick: () => global.App.go('builder') }, 'Construir ahora')
              ])
          ])
        ])
      ])
    ]);

    clear(main).appendChild(view);
  }

  function stat(ic, num, lab, kind) {
    return el('.stat' + (kind ? '.' + kind : ''), {}, [
      el('.s-ic', { text: ic }), el('.s-num', { text: String(num) }), el('.s-lab', { text: lab })
    ]);
  }
  function quick(ic, title, desc, onClick) {
    return el('.item', { onClick, style: 'cursor:pointer' }, [
      el('.it-ic', { text: ic }),
      el('.it-body', {}, [el('.it-title', { text: title }), el('.it-meta', { text: desc })]),
      el('span.ic', { text: '›', style: 'font-size:22px;color:#7a8699' })
    ]);
  }
  function recentItem(c) {
    const sc = c.rubricaScores && Object.keys(c.rubricaScores).length;
    return el('.item', {}, [
      el('.it-ic', { text: '📝', style: 'background:#e6f0fa' }),
      el('.it-body', {}, [
        el('.it-title', { text: c.titulo }),
        el('.it-meta', { text: c.meta.eje + ' · ' + c.meta.nivel })
      ]),
      el('.it-actions', {}, [
        sc ? badge('Evaluado', 'green') : null,
        el('button.btn.btn-sm', { onClick: () => { global.Store.setCurrent(c.id); global.App.go('generator'); } }, 'Abrir')
      ])
    ]);
  }

  (global.MODULES = global.MODULES || []).push({ id: 'dashboard', label: 'Inicio', icon: '🏠', render });
})(window);
