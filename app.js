const STORAGE_KEY = 'fitlog_workouts_v2';
const THEME_KEY = 'fitlog_theme';
const form = document.getElementById('workout-form');
const list = document.getElementById('workout-list');
const dateInput = document.getElementById('date');
const editIdInput = document.getElementById('edit-id');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const filterBtns = document.querySelectorAll('.filter-btn');
let workouts = loadWorkouts();
let statusFilter = 'all';
dateInput.valueAsDate = new Date();
if (localStorage.getItem(THEME_KEY) === 'dark') {
document.body.classList.add('dark');
}
function loadWorkouts() {
try {
const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
return Array.isArray(data) ? data : [];
} catch {
return [];
}
}
function saveAndRender() {
localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
render();
}
function updateStats() {
const total = workouts.length;
const done = workouts.filter(w => w.done).length;
const volume = workouts.reduce((sum, w) => sum + (w.sets * w.reps * (w.weight || 0)), 0);
const percent = total ? Math.round((done / total) * 100) : 0;
document.getElementById('total-count').textContent = total;
document.getElementById('done-count').textContent = done;
document.getElementById('total-volume').textContent = ${volume.toLocaleString('ru-RU')} кг;
document.getElementById('progress-percent').textContent = ${percent}%;
document.getElementById('progress-fill').style.width = ${percent}%;
}
function render() {
updateStats();
const query = searchInput.value.trim().toLowerCase();
const cat = categoryFilter.value;
const filtered = workouts.filter(item => {
const matchStatus =
statusFilter === 'all' ||
(statusFilter === 'done' && item.done) ||
(statusFilter === 'pending' && !item.done);
const matchCat = cat === 'all' || item.category === cat;
const matchText =
item.exercise.toLowerCase().includes(query) ||
(item.notes && item.notes.toLowerCase().includes(query));
return matchStatus && matchCat && matchText;
});
list.innerHTML = '';
if (filtered.length === 0) {
list.innerHTML = 'Записей по выбранным фильтрам нет. Добавь новую тренировку выше!';
return;
}
filtered.forEach(item => {
const li = document.createElement('li');
li.className = workout-item ${item.done ? 'done' : ''};
const weightText = item.weight > 0 ? ${item.weight} кг : 'свой вес';
const noteHtml = item.notes ? <div class="item-note">«${item.notes}»</div> : '';
li.innerHTML = <div> <div class="item-top"> <span class="badge">${item.category}</span> <strong class="item-title">${item.exercise}</strong> <small style="color: var(--text-muted)">• ${item.date}</small> </div> <div class="item-metrics">${item.sets} подх. × ${item.reps} повт. • Вес: ${weightText}</div> ${noteHtml} </div> <div class="item-actions"> <button class="act-btn act-done" onclick="toggleDone(${item.id})"> ${item.done ? 'Вернуть' : 'Готово'} </button> <button class="act-btn act-edit" onclick="startEdit(${item.id})">Изменить</button> <button class="act-btn act-del" onclick="deleteWorkout(${item.id})">Удалить</button> </div>;
list.appendChild(li);
});
}
form.addEventListener('submit', e => {
e.preventDefault();
const payload = {
exercise: document.getElementById('exercise').value.trim(),
category: document.getElementById('category').value,
sets: Number(document.getElementById('sets').value),
reps: Number(document.getElementById('reps').value),
weight: Number(document.getElementById('weight').value),
date: dateInput.value,
notes: document.getElementById('notes').value.trim(),
};
const editId = Number(editIdInput.value);
if (editId) {
workouts = workouts.map(w => (w.id === editId ? { ...w, ...payload } : w));
resetFormMode();
} else {
workouts.unshift({ id: Date.now(), done: false, ...payload });
}
form.reset();
dateInput.valueAsDate = new Date();
saveAndRender();
});
function resetFormMode() {
editIdInput.value = '';
formTitle.textContent = 'Новая запись';
submitBtn.textContent = 'Добавить в дневник';
cancelEditBtn.classList.add('hidden');
}
cancelEditBtn.addEventListener('click', () => {
form.reset();
dateInput.valueAsDate = new Date();
resetFormMode();
});
window.startEdit = id => {
const item = workouts.find(w => w.id === id);
if (!item) return;
editIdInput.value = item.id;
document.getElementById('exercise').value = item.exercise;
document.getElementById('category').value = item.category;
document.getElementById('sets').value = item.sets;
document.getElementById('reps').value = item.reps;
document.getElementById('weight').value = item.weight;
dateInput.value = item.date;
document.getElementById('notes').value = item.notes || '';
formTitle.textContent = 'Редактирование записи';
submitBtn.textContent = 'Сохранить изменения';
cancelEditBtn.classList.remove('hidden');
window.scrollTo({ top: 0, behavior: 'smooth' });
};
window.toggleDone = id => {
workouts = workouts.map(w => (w.id === id ? { ...w, done: !w.done } : w));
saveAndRender();
};
window.deleteWorkout = id => {
workouts = workouts.filter(w => w.id !== id);
saveAndRender();
};
document.querySelectorAll('.preset-btn').forEach(btn => {
btn.addEventListener('click', () => {
document.getElementById('exercise').value = btn.dataset.name;
document.getElementById('category').value = btn.dataset.cat;
document.getElementById('sets').value = btn.dataset.sets;
document.getElementById('reps').value = btn.dataset.reps;
document.getElementById('weight').value = btn.dataset.weight;
});
});
filterBtns.forEach(btn => {
btn.addEventListener('click', () => {
filterBtns.forEach(b => b.classList.remove('active'));
btn.classList.add('active');
statusFilter = btn.dataset.filter;
render();
});
});
searchInput.addEventListener('input', render);
categoryFilter.addEventListener('change', render);
document.getElementById('theme-toggle').addEventListener('click', () => {
document.body.classList.toggle('dark');
localStorage.setItem(THEME_KEY, document.body.classList.contains('dark') ? 'dark' : 'light');
});
document.getElementById('export-btn').addEventListener('click', () => {
const blob = new Blob([JSON.stringify(workouts, null, 2)], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = fitlog-backup-${new Date().toISOString().slice(0, 10)}.json;
a.click();
URL.revokeObjectURL(url);
});
document.getElementById('import-file').addEventListener('change', e => {
const file = e.target.files[0];
if (!file) return;
const reader = new FileReader();
reader.onload = ev => {
try {
const parsed = JSON.parse(ev.target.result);
if (Array.isArray(parsed)) {
workouts = parsed;
saveAndRender();
} else {
alert('Неверный формат файла');
}
} catch {
alert('Ошибка чтения JSON');
}
};
reader.readAsText(file);
e.target.value = '';
});
render();
