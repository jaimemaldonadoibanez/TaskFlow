// Modernización de las funciones originales addTask, editTask y removeTask.
const input = document.getElementById('taskInput');
const ul = document.getElementById('todoList');
const message = document.getElementById('message');
const key = 'taskflow.tasks.v1';
let tasks = [], filter = 'all';
// Recuperar las tareas almacenadas en el navegador.
try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(saved)) tasks = saved.filter(t => t && typeof t.text === 'string' && typeof t.done === 'boolean');
} catch { message.textContent = 'No se pudieron recuperar las tareas.'; }
function save() {
    try { localStorage.setItem(key, JSON.stringify(tasks)); }
    catch { message.textContent = 'No se pudieron guardar los cambios.'; }
}
function addTask() {
    const taskText = input.value.trim();
    if (!taskText) { message.textContent = 'Escribe una tarea válida.'; return; }
    tasks.push({text:taskText, done:false});
    input.value = ''; message.textContent = 'Tarea agregada.';
    save(); render(); input.focus();
}
function editTask(task) {
    const newTask = prompt('Editar tarea:', task.text);
    if (newTask === null) return;
    if (!newTask.trim() || newTask.trim().length > 150) { message.textContent = 'Escribe entre 1 y 150 caracteres.'; return; }
    task.text = newTask.trim(); message.textContent = 'Tarea editada.'; save(); render();
}
function removeTask(task) {
    if (!confirm('¿Eliminar esta tarea?')) return;
    tasks = tasks.filter(t => t !== task); message.textContent = 'Tarea eliminada.'; save(); render();
}
// Crear elementos del DOM sin insertar HTML proporcionado por el usuario.
function render() {
    ul.replaceChildren();
    const visible = tasks.filter(t => filter === 'all' || (filter === 'completed' ? t.done : !t.done));
    visible.forEach(task => {
        const li = document.createElement('li');
        li.classList.toggle('done', task.done);
        const check = document.createElement('input'); check.type = 'checkbox'; check.checked = task.done;
        check.setAttribute('aria-label', 'Completar: ' + task.text);
        check.addEventListener('change', () => { task.done = check.checked; save(); render(); });
        const span = document.createElement('span'); span.textContent = task.text;
        const editButton = document.createElement('button'); editButton.textContent = 'Editar';
        editButton.addEventListener('click', () => editTask(task));
        const removeButton = document.createElement('button'); removeButton.textContent = 'Eliminar'; removeButton.className = 'delete';
        removeButton.addEventListener('click', () => removeTask(task));
        li.append(check, span, editButton, removeButton); ul.appendChild(li);
    });
    const completed = tasks.filter(t => t.done).length;
    document.getElementById('total').textContent = tasks.length;
    document.getElementById('pending').textContent = tasks.length - completed;
    document.getElementById('completed').textContent = completed;
    const progress = document.getElementById('progress'); progress.max = tasks.length || 1; progress.value = completed;
    document.getElementById('empty').hidden = visible.length !== 0;
}
document.getElementById('taskForm').addEventListener('submit', e => { e.preventDefault(); addTask(); });
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    render();
}));
const themeButton = document.getElementById('theme');
function setTheme(light) {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    themeButton.textContent = light ? 'Modo oscuro' : 'Modo claro';
    themeButton.setAttribute('aria-pressed', String(light));
}
try { setTheme(localStorage.getItem('taskflow.theme') === 'light'); } catch { setTheme(false); }
themeButton.addEventListener('click', () => {
    const light = document.documentElement.dataset.theme !== 'light'; setTheme(light);
    try { localStorage.setItem('taskflow.theme', light ? 'light' : 'dark'); } catch { message.textContent = 'No se pudo guardar el tema.'; }
});
render();
