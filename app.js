const STORAGE_KEY = 'workout_tracker_data_v1';

const form = document.getElementById('workout-form');
const list = document.getElementById('workout-list');
const dateInput = document.getElementById('date');
const totalCountEl = document.getElementById('total-count');
const doneCountEl = document.getElementById('done-count');
const exportBtn = document.getElementById('export-btn');
const importFile = document.getElementById('import-file');

dateInput.valueAsDate = new Date();

let workouts = loadFromStorage();

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
  render();
}

function render() {
  list.innerHTML = '';
  let doneCount = 0;

  if (workouts.length === 0) {
    list.innerHTML = '<li class="empty-state">Записей пока нет. Добавь первую тренировку выше!</li>';
  }

  workouts.forEach((item, index) => {
    if (item.done) doneCount += 1;

    const li = document.createElement('li');
    li.className = `workout-item ${item.done ? 'done' : ''}`;

    li.innerHTML = `
      <div>
        <div class="item-title">
          <strong>${item.exercise}</strong> — ${item.sets} подх. × ${item.reps} повт.
          (${item.weight > 0 ? item.weight + ' кг' : 'свой вес'})
        </div>
        <div class="item-meta">Дата: ${item.date}</div>
      </div>
      <div class="actions">
        <button class="btn-done" onclick="toggleDone(${index})">
          ${item.done ? 'Вернуть' : 'Готово'}
        </button>
        <button class="btn-del" onclick="deleteWorkout(${index})">Удалить</button>
      </div>
    `;

    list.appendChild(li);
  });

  totalCountEl.textContent = workouts.length;
  doneCountEl.textContent = doneCount;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const newWorkout = {
    id: Date.now(),
    exercise: document.getElementById('exercise').value.trim(),
    sets: Number(document.getElementById('sets').value),
    reps: Number(document.getElementById('reps').value),
    weight: Number(document.getElementById('weight').value),
    date: dateInput.value,
    done: false,
  };

  workouts.unshift(newWorkout);
  form.reset();
  dateInput.valueAsDate = new Date();
  saveAndRender();
});

exportBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(workouts, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `workouts-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

importFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const imported = JSON.parse(event.target.result);
      if (Array.isArray(imported)) {
        workouts = imported;
        saveAndRender();
      } else {
        alert('Неверный формат файла базы.');
      }
    } catch {
      alert('Не удалось прочитать JSON-файл.');
    }
  };
  reader.readAsText(file);
  importFile.value = '';
});

window.toggleDone = (index) => {
  workouts[index].done = !workouts[index].done;
  saveAndRender();
};

window.deleteWorkout = (index) => {
  workouts.splice(index, 1);
  saveAndRender();
};

render();
