const form = document.getElementById('workout-form');
const list = document.getElementById('workout-list');
const dateInput = document.getElementById('date');
const totalCountEl = document.getElementById('total-count');
const doneCountEl = document.getElementById('done-count');

dateInput.valueAsDate = new Date();

let workouts = JSON.parse(localStorage.getItem('workouts')) || [];

function saveAndRender() {
  localStorage.setItem('workouts', JSON.stringify(workouts));
  render();
}

function render() {
  list.innerHTML = '';
  let doneCount = 0;

  workouts.forEach((item, index) => {
    if (item.done) doneCount += 1;

    const li = document.createElement('li');
    li.className = `workout-item ${item.done ? 'done' : ''}`;

    li.innerHTML = `
      <div>
        <strong>${item.exercise}</strong> — ${item.sets}×${item.reps}
        (${item.weight > 0 ? item.weight + ' кг' : 'свой вес'})
        <br><small>Дата: ${item.date}</small>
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

window.toggleDone = (index) => {
  workouts[index].done = !workouts[index].done;
  saveAndRender();
};

window.deleteWorkout = (index) => {
  workouts.splice(index, 1);
  saveAndRender();
};

render();
