// ================================ 
// 1. REFERENCIAS DOM 
// ================================ 

const form = document.getElementById('noteForm');
const notesContainer = document.querySelector('#notes');
const counter = document.querySelector('#counter');
const emptyState = document.querySelector('#emptyState');
const clearBtn = document.querySelector('#clearForm');
const formFeedback = document.querySelector('#formFeedback');
const titleInput = document.querySelector('#title');
const API_BASE = 'api/api.php';
//const API_BASE = 'http://localhost/programador_web_avanzado/648/js_ajax/api/api.php';


// ================================ 
// 2. UTILIDADES / UX 
// ================================

function refreshCounter() {
  const total = notesContainer.querySelectorAll('.note').length;
  counter.textContent = `(${total})`;
  emptyState.style.display = total === 0 ? 'block' : 'none';
}

function setFormFeedback(msg) {
  formFeedback.textContent = msg;
  if (!/cargando|guardando/i.test(msg)) {
    setTimeout(() => (formFeedback.textContent = ''), 1800);
  }
}

function setLoadingUI(loading) {
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = loading;
  submitBtn.textContent = loading ? 'Guardando…' : 'Agregar';
  form.setAttribute('aria-busy', loading ? 'true' : 'false');
}


// ================================ 
// 3. CREACIÓN DE NODOS (XSS-safe) 
// ================================

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createNoteNode(id, title, content) {
  const article = document.createElement('article');
  article.classList.add('note');
  article.dataset.id = id;
  article.insertAdjacentHTML('afterbegin', `
    <h4>${escapeHTML(title)}</h4>
    <p>${escapeHTML(content)}</p>
    <div class="actions">
      <button type="button" data-action="toggle">Destacar</button>
      <button type="button" data-action="remove" class="danger">Eliminar</button>
    </div>
  `);
  return article;
}


// ================================ 
// 4. INSERTAR EN EL DOM 
// ================================

function addNoteToDOM(id, title, content) {
  notesContainer.append(createNoteNode(id, title, content));
  refreshCounter();
}


// ================================ 
// 5. AJAX (Fetch API) 
// ================================

/**
 * GET: Carga todas las notas del servidor (AJAX)
 */
async function loadNotes() {
  try {
    setFormFeedback('Cargando notas…');
    const resp = await fetch(API_BASE, { cache: 'no-cache' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
    const data = await resp.json(); // espera array: [{id,title,content}]

    notesContainer.innerHTML = '';
    (Array.isArray(data) ? data : []).forEach(n =>
      addNoteToDOM(n.id, n.title, n.content)
    );
    setFormFeedback('Notas cargadas');
  } catch (err) {
    console.error('Fallo al cargar notas:', err);
    setFormFeedback('No se pudieron cargar las notas.');
  } finally {
    refreshCounter();
  }
}

/**
 * POST: Guarda una nueva nota en el servidor (AJAX)
 * @param {{title:string, content:string}} note 
 * @returns {Promise<{id:string,title:string,content:string}>}
 */
async function saveNoteAJAX(note) {
  const resp = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(note),
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
  return resp.json();
}


// ================================ 
// 6. EVENTOS 
// ================================

// Enviar formulario → POST AJAX + pintar sin recargar
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = new FormData(form);
  const title = (data.get('title') || '').trim();
  const content = (data.get('content') || '').trim();
  if (!title || !content) return setFormFeedback('Completar título y contenido');

  try {
    setLoadingUI(true);
    setFormFeedback('Guardando nota…');

    // 1) Petición AJAX para persistir en servidor
    const created = await saveNoteAJAX({ title, content });

    // 2) Actualización parcial del DOM (núcleo de AJAX)
    addNoteToDOM(created.id, created.title, created.content);

    // 3) Limpiar y foco
    form.reset();
    titleInput.focus();
    setFormFeedback('Nota agregada');
  } catch (err) {
    console.error('Fallo al guardar:', err);
    setFormFeedback('No se pudo guardar la nota.');
  } finally {
    setLoadingUI(false);
  }
});

// Limpiar formulario (UI)
clearBtn.addEventListener('click', () => {
  form.reset();
  titleInput.focus();
  setFormFeedback('Formulario limpio');
});

// Delegación para acciones de cada nota (solo DOM por ahora)
notesContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const article = btn.closest('.note');
  if (!article) return;

  const action = btn.dataset.action;

  if (action === 'toggle') {
    article.classList.toggle('highlight');
  }

  if (action === 'remove') {
    // Solo UI; si querés persistir, luego agregamos DELETE a la API
    article.remove();
    refreshCounter();
  }
});

// Carga inicial (GET AJAX)
document.addEventListener('DOMContentLoaded', loadNotes);
