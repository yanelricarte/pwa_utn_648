// ================================ 
// // 1. Referencias a elementos del DOM 
// // ================================ 
 


//document.getElementById('noteForm'): selecciona un elemnento por
const form = document.getElementById('noteForm');

// document.querySelector('#notes'): selecciona un elemento por su selector CSS (más versátil) - selecciona el primer elemento que coicida con el selector 

const notesContainer = document.querySelector('#notes');
const counter = document.querySelector('#counter');
const emptyState = document.querySelector('#emptyState');
const clearBtn = document.querySelector('#clearForm');
const formFeedback = document.querySelector('#formFeedback');


// ================================ 
// // 2. UTILIDADES 
// // ================================

function refreshCounter() {
  const total = notesContainer.querySelectorAll('.note').length;
  counter.textContent = `(${total})`;
  emptyState.style.display = total === 0 ? 'block' : 'none';
}
function setFormFeedback(msg) {
  formFeedback.textContent = msg;
  setTimeout(() => (formFeedback.textContent = ''), 2000);
}

// ================================ 
// // 3. CREACIÓN DE NODOS 
// // ================================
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
// // 4) INSERTAR EN EL DOM 
// // ================================
function addNoteToDOM(id, title, content) {
  notesContainer.append(createNoteNode(id, title, content));
  refreshCounter();
}


// ================================ 
// // 4) EVENTOS 
// // ================================
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const title = (data.get('title') || '').trim();
  const content = (data.get('content') || '').trim();
  if (!title || !content) return setFormFeedback('Completar título y contenido');

  addNoteToDOM(Date.now().toString(), title, content);
  form.reset();
  document.getElementById('title').focus();
  setFormFeedback('Nota agregada');

});





document.addEventListener('DOMContentLoaded', refreshCounter);
