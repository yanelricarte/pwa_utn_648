# Bloc de notas DOM — Parte 1 (Front + AJAX)

> **Objetivo de esta clase:** construir el **front** que maneja el formulario, actualiza el DOM y **prepara** las llamadas AJAX con `fetch`.  
> **Aún no hay backend**: por eso hoy las llamadas fallan de forma controlada. En la **próxima clase** agregamos `api.php` y todo queda funcional.

---

## ¿Qué hicimos en `main.js`?

1. **Referencias al DOM**  
   - Tomamos elementos como el formulario, contenedores, contador, etc.

2. **Utilidades de UX**  
   - `setFormFeedback` para mensajes al usuario.  
   - `setLoadingUI` para deshabilitar el botón durante la “carga/guardado”.  
   - `refreshCounter` para mostrar cuántas notas hay y el estado vacío.

3. **Creación e inserción de nodos**  
   - `createNoteNode` arma el HTML de cada nota (con `escapeHTML` para evitar XSS).  
   - `addNoteToDOM` agrega una nota al contenedor y refresca el contador.

4. **Contrato AJAX (Fetch API)**  
   - **GET** (`loadNotes`): pide a `api/api.php` un **JSON array** `[{id,title,content}, ...]` y pinta las notas.  
   - **POST** (`saveNoteAJAX`): envía `{title, content}` en JSON y espera la **nota creada** `{id,title,content}` para agregarla al DOM.
   - Hoy estas llamadas **fallarán** (404/500) porque `api.php` **no existe todavía**. Lo manejamos con mensajes claros para el alumno.

5. **Eventos**  
   - **submit** del formulario: valida, muestra “Guardando…”, dispara el POST (cuando exista el backend), agrega la nota al DOM y resetea.  
   - Delegación de eventos en el listado para **Destacar/Eliminar** (acciones **locales** en la UI, sin persistencia).

---

## ¿Por qué hoy no vemos notas?

- El front intenta hacer `fetch('api/api.php')`.  
- **Ese archivo no existe todavía**; lo creamos en la **próxima clase**.  
- Por eso `loadNotes()` y `saveNoteAJAX()` muestran mensajes de “API no disponible”.

---

## Requisitos para que funcione en la próxima clase

Crearemos `api/api.php` para cumplir este **contrato**:

- **GET** `api.php` → responde `200` con:
  ```json
  [
    {"id":"123","title":"Título","content":"Texto"},
    {"id":"124","title":"Otro","content":"…"}
  ]
