const STORAGE_KEY = 'workouts_clean_v1';

const form = document.getElementById('workout-form');
const list = document.getElementById('workout-list');
const dateInput = document.getElementById('date');
const editIdInput = document.getElementById('edit-id');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const searchInput = document.getElementById('search');
const filterStatus = document.getElementById('filter-status');

let workouts = loadWorkouts();
dateInput.valueAsDate = new Date();

function loadWorkouts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
  render();
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const status = filterStatus.value;

  const visible = workouts.filter((item) => {
    const okStatus =
      status === 'all' ||
      (status === 'done' && item.done) ||
      (status === 'pending' && !item.done);
    const okQuery = item.exercise.toLowerCase().includes(query);
    return okStatus && okQuery;
  });

  document.getElementById('total-count').textContent = workouts.length;
  document.getElementById('done-count').textContent = workouts.filter((w) => w.done).length;

  list.innerHTML = '';

  if (visible.length === 0) {
    list.innerHTML = '<li class="empty">Записей пока нет.</li>';
    return;
  }

  visible.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'item' + (item.done ? ' done' : '');
    const weightStr = item.weight > 0 ? item.weight + ' кг' : 'свой вес';

    li.innerHTML =
      '<div>' +
      '<div class="title"><strong>' + item.exercise + '</strong> [' + item.category + ']</div>' +
      '<div class="meta">' + item.sets + '×' + item.reps + ' • ' + weightStr + ' • ' + item.date + '</div>' +
      '</div>' +
      '<div class="actions">' +
      '<button type="button" class="btn-ok" data-action="toggle" data-id="' + item.id + '">' +
      (item.done ? 'Вернуть' : 'Готово') +
      '</button>' +
      '<button type="button" data-action="edit" data-id="' + item.id + '">Изменить</button>' +
      '<button type="button" class="btn-del" data-action="delete" data-id="' + item.id + '">Удалить</button>' +
      '</div>';

    list.appendChild(li);
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const record = {
    exercise: document.getElementById('exercise').value.trim(),
    category: document.getElementById('category').value,
    sets: Number(document.getElementById('sets').value),
    reps: Number(document.getElementById('reps').value),
    weight: Number(document.getElementById('weight').value) || 0,
    date: dateInput.value,
  };

  const editId = Number(editIdInput.value);
  if (editId) {
    workouts = workouts.map((w) => (w.id === editId ? { ...w, ...record } : w));
    stopEdit();
  } else {
    workouts.unshift({ id: Date.now(), done: false, ...record });
  }

  form.reset();
  dateInput.valueAsDate = new Date();
  saveAndRender();
});

list.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === 'toggle') {
    workouts = workouts.map((w) => (w.id === id ? { ...w, done: !w.done } : w));
    saveAndRender();
  } else if (action === 'delete') {
    workouts = workouts.filter((w) => w.id !== id);
    saveAndRender();
  } else if (action === 'edit') {
    const item = workouts.find((w) => w.id === id);
    if (!item) return;
    editIdInput.value = item.id;
    document.getElementById('exercise').value = item.exercise;
    document.getElementById('category').value = item.category;
    document.getElementById('sets').value = item.sets;
    document.getElementById('reps').value = item.reps;
    document.getElementById('weight').value = item.weight;
    dateInput.value = item.date;
    submitBtn.textContent = 'Сохранить';
    cancelBtn.classList.remove('hidden');
  }
});

function stopEdit() {
  editIdInput.value = '';
  submitBtn.textContent = 'Добавить';
  cancelBtn.classList.add('hidden');
}

cancelBtn.addEventListener('click', () => {
  form.reset();
  dateInput.valueAsDate = new Date();
  stopEdit();
});

searchInput.addEventListener('input', render);
filterStatus.addEventListener('change', render);

document.getElementById('export-btn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(workouts, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'workouts.json';
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('import-file').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (Array.isArray(data)) {
        workouts = data;
        saveAndRender();
      }
    } catch {}
  };
  reader.readAsText(file);
  e.target.value = '';
});

render();
