# END · Educación Física UNAB

**Escuela de Ciencias del Deporte · Universidad Andrés Bello**

Aplicación web para **generar, evaluar y exportar casos de reflexión pedagógica**
del tipo **Evaluación Nacional Diagnóstica (END)** de la formación inicial docente,
alineados a las Bases Curriculares de **Educación Física y Salud** (Mineduc, Chile).

Es una aplicación **100 % estática** (HTML + CSS + JavaScript vanilla, sin backend
ni dependencias de build). Funciona enteramente en el navegador y persiste los
datos en `localStorage`. Lista para alojarse en GitHub Pages, Netlify, Vercel o
cualquier servidor de archivos estáticos.

---

## 1. Requerimientos funcionales

### RF-01 · Panel de inicio (Dashboard)
- Muestra indicadores: casos creados, casos evaluados, ejes abordados y dimensiones END.
- Accesos rápidos a las funciones principales y lista de casos recientes.

### RF-02 · Constructor de casos
- Selección de la **asignatura de la carrera** desde el **Plan de Estudios de
  Pedagogía en Educación Física (UNAB · Decreto 2640/2019)** — **todas las asignaturas reales del plan (excepto Inglés)** (semestres I–X, con su código y nombre oficial). Al elegirla se **cargan
  de inmediato sus Resultados de Aprendizaje (RA) y unidades con contenidos**. El/la
  docente **selecciona los RA** a trabajar y puede **agregar asignaturas, RA y
  unidades** propias.
- **Cruce con un entorno pedagógico-deportivo** (p. ej. *Handball*) y un **ámbito
  del problema**, para orientar el caso a una educación de alta calidad.
- Selección de **uno o varios ámbitos del problema**: *Aprendizaje motor y
  disciplinar*, *Convivencia y clima escolar*, *Inclusión y diversidad*, *Motivación
  y compromiso* y *Seguridad y autocuidado*. Cada ámbito agrega una arista al caso y
  sugiere estándares MBE; con varios, el caso integra todas las aristas.
- Selección de **nivel** y de **uno o varios ejes curriculares** (Habilidades
  motrices · Vida activa y saludable · Seguridad, juego limpio y liderazgo); el caso
  integra los ejes elegidos.
- **Unidades temáticas asociables a la asignatura** (p. ej. unidades de *Fisiología
  del ejercicio*) o al currículum escolar (nivel y eje), con **OA alineados a las
  Bases Curriculares / Planes y Programas (Mineduc)** —códigos `EF0x OA NN`,
  `EF1M/EF2M OA NN`, `EFyS 3°-4° medio (FG)`— y sus **contenidos**. Todo ampliable.
- **Complejidad del caso** (Básico · Intermedio · Avanzado). En **Avanzado** el caso
  suma factores de contexto (tiempo, espacio, implementos, cobertura, NEE sin apoyo),
  **cruza un segundo ámbito** del problema y exige **priorizar y decidir con
  información incompleta**; la resolución incorpora esa jerarquización.
- Selección de **unidad temática** (con OA de referencia y aprendizaje en foco),
  filtrada por nivel y eje. Permite **agregar unidades propias**.
- Selección de **contenidos** (los de la unidad + contenidos propios reutilizables);
  permite **agregar contenidos** sobre la marcha.
- Selección múltiple de los **8 estándares disciplinarios oficiales (A–H)** de
  Educación Física y Salud y de
  **estándares pedagógicos del MBE 2021** (Dominios A–D, 12 estándares). Permite
  **agregar estándares propios**.
- Selección de **dimensiones de la rúbrica END** (Análisis, Fundamentación,
  Decisiones, Evaluación, Reflexión), cada una asociada a estándares MBE.
- Complejidad, título, autor/a, **semilla** de reproducibilidad y **situación
  pedagógica personalizada** (opcional). La selección se persiste.

### RF-03 · Construcción / generación del caso
- **Construir caso**: compone el caso con la selección del/la docente: identificación,
  unidad y OA, aprendizaje, contenidos, estándares, contexto, situación, tensiones y
  **preguntas de reflexión** (una por dimensión).
- **Autocompletar / Caso rápido**: genera una selección coherente automáticamente.
- Generación **reproducible** por semilla. Acciones: duplicar, copiar, evaluar, exportar.

### RF-03c · Resolución de referencia y pauta
- **Caso resuelto en profundidad**: respuesta experta orientadora por cada pregunta
  (nivel Destacado), construida con la unidad, OA, contenidos y estándares del caso.
- **Pauta de evaluación (rúbrica de referencia)**: nivel esperado y descriptor por
  criterio, con opción de **aplicarla** a la evaluación interactiva. Ambas se pueden
  ver desde el caso, copiar y **exportar** (PDF/HTML).

### RF-03b · Catálogo curricular
- Visualiza los referentes base (Bases Curriculares EF y MBE 2021) y gestiona
  (agregar/eliminar) **unidades temáticas, contenidos y estándares** propios, que
  quedan disponibles en el Constructor y se incluyen en los respaldos.

### RF-03d · Banco de casos por defecto
- Batería de **5 casos por asignatura** lista para usar (43 × 5 ≈ **215 casos**),
  generados de forma **determinista** y variando ámbito (aprendizaje, convivencia,
  inclusión, motivación, seguridad), complejidad, nivel y unidad. Cada caso trae
  situación, preguntas de reflexión, **resolución de referencia** y **rúbrica END**.
  Se pueden abrir, guardar en la biblioteca o exportar.

### RF-04 · Biblioteca de casos
- Listado de todos los casos con eje, nivel, estado de evaluación y fecha.
- Acciones por caso: abrir, evaluar, exportar y eliminar (con confirmación).
- **Importar / exportar** toda la biblioteca como archivo JSON (modo combinar o reemplazar).

### RF-05 · Evaluación con rúbrica END
- Rúbrica analítica con un **criterio por dimensión**, **referencia a los estándares
  MBE** de cada criterio y 4 niveles de desempeño (Destacado 4 · Competente 3 ·
  Básico 2 · Insuficiente 1).
- Selección interactiva del nivel por criterio; **cálculo automático** del puntaje,
  porcentaje y nivel global. Reinicio de puntajes.
- **Retroalimentación** por criterio y comentario global, persistidos e incluidos en
  la exportación del caso evaluado.

### RF-07 · Configuración
- Desde el encabezado (⚙️): nombre del/la **docente** y **pie institucional** del
  documento; opción de **borrar todos los datos** locales.

### RF-06 · Exportación e impresión
- **Imprimir / PDF** mediante el navegador (estilos de impresión optimizados).
- Descargar **HTML autónomo**, **TXT** y **JSON**; **copiar** al portapapeles.
- Opciones: incluir rúbrica, resolución de referencia, pauta y **espacio de
  respuesta con una plana completa por pregunta** (hoja pautada). Vista previa en vivo.

### Requerimientos no funcionales
- **Sin servidor**: ejecuta en cliente; datos en `localStorage`.
- **Responsive** (escritorio y móvil) y accesible por teclado.
- **Sin dependencias** salvo Google Fonts (degrada a fuentes del sistema).
- Identidad visual institucional UNAB / EFI.

---

## 2. Arquitectura

```
index.html              Punto de entrada, carga ordenada de módulos
css/unab.css            Sistema de diseño institucional + estilos de impresión
js/
  data.js               Modelo de dominio (currículum, dimensiones, bancos)
  engine.js             Motor de generación (PRNG con semilla) y rúbrica
  state.js              Estado + persistencia en localStorage (Store)
  ui.js                 Utilidades DOM, toasts, modales, descargas
  doc-render.js         Render del documento del caso (DOM y texto)
  rubric.js             Render de rúbrica interactiva y cálculo de puntaje
  mod-dashboard.js      Vista de inicio
  mod-params.js         Constructor de casos (selección + agregar)
  mod-catalog.js        Catálogo curricular (unidades/contenidos/estándares)
  mod-generator.js      Caso actual (vista previa + acciones)
  mod-rubric.js         Evaluación con rúbrica END
  mod-files.js          Biblioteca (CRUD + import/export)
  mod-export.js         Exportación e impresión
  app.js                Orquestador: header, navegación y enrutamiento por hash
```

Cada módulo se registra en `window.MODULES` y `app.js` construye la navegación y
enruta por *hash* (`#dashboard`, `#generator`, …).

---

## 3. Uso local

No requiere instalación. Para evitar restricciones de algunos navegadores con
`file://`, sirve la carpeta con un servidor estático:

```bash
# Python
python3 -m http.server 8080
# o Node
npx serve .
```

Luego abre `http://localhost:8080`.

---

## 4. Despliegue web

### GitHub Pages
1. Sube el repositorio a GitHub.
2. *Settings → Pages → Build and deployment → Source: Deploy from a branch.*
3. Selecciona la rama (p. ej. `main`) y carpeta `/ (root)`.
4. La app quedará en `https://<usuario>.github.io/<repo>/`.

### Netlify / Vercel
- Arrastra la carpeta o conecta el repositorio. **No hay paso de build**:
  *Publish directory* = raíz del proyecto.

---

## 5. Referencias curriculares
- Plan de Estudios de la carrera de Pedagogía en Educación Física, Universidad
  Andrés Bello — **Decreto EFI 2640/2019** (asignaturas, Resultados de Aprendizaje
  y unidades de la carrera).
- Bases Curriculares de Educación Física y Salud (Mineduc) y sus Objetivos de
  Aprendizaje por curso/eje — Currículum Nacional.
- Planes y Programas de Educación Física y Salud (incluida la Priorización Curricular).
- Marco para la Buena Enseñanza (MBE) 2021 — estándares pedagógicos.
- Orientaciones Didácticas de Educación Física y Salud (Unidad de Currículum y
  Evaluación, Mineduc, 2023).

## 6. Privacidad
Toda la información se guarda **localmente en el navegador** del usuario. No se
envían datos a ningún servidor. Usa *Exportar* para respaldar tus casos.
