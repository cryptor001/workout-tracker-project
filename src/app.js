import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import chalk from 'chalk';
import { getWorkouts, saveWorkouts } from './storage.js';
import { clearScreen, printHeader, printMenu, printWorkoutsList, printMessage } from './ui.js';

const rl = readline.createInterface({ input, output });

async function pause() {
  await rl.question(chalk.gray('Нажмите Enter, чтобы вернуться в меню...'));
}

async function handleView() {
  clearScreen();
  printHeader('МОИ ТРЕНИРОВКИ');
  const workouts = await getWorkouts();
  printWorkoutsList(workouts);
  await pause();
}

async function handleCreate() {
  clearScreen();
  printHeader('НОВАЯ ТРЕНИРОВКА');

  const title = await rl.question('Название (например, День ног): ');
  const type = await rl.question('Тип (Силовая / Кардио / Растяжка): ');
  const duration = await rl.question('Длительность в минутах: ');
  const notes = await rl.question('Заметки (необязательно): ');

  if (!title.trim() || !duration.trim()) {
    printMessage('Название и длительность обязательны для заполнения!', 'error');
    await pause();
    return;
  }

  const workouts = await getWorkouts();
  const newWorkout = {
    id: Date.now(),
    date: new Date().toLocaleDateString('ru-RU'),
    title: title.trim(),
    type: type.trim() || 'Общая',
    duration: Number(duration) || 0,
    notes: notes.trim()
  };

  workouts.push(newWorkout);
  await saveWorkouts(workouts);

  printMessage('Тренировка успешно добавлена!', 'success');
  await pause();
}

async function handleEdit() {
  clearScreen();
  printHeader('РЕДАКТИРОВАНИЕ');
  const workouts = await getWorkouts();
  printWorkoutsList(workouts);

  if (workouts.length === 0) {
    await pause();
    return;
  }

  const numStr = await rl.question('Введите номер тренировки для изменения (или 0 для отмены): ');
  const index = Number(numStr) - 1;

  if (numStr === '0') return;
  if (isNaN(index) || index < 0 || index >= workouts.length) {
    printMessage('Неверный номер тренировки.', 'error');
    await pause();
    return;
  }

  const target = workouts[index];
  console.log(chalk.gray('\nОставьте поле пустым, если не хотите его менять:\n'));

  const newTitle = await rl.question(`Название (${target.title}): `);
  const newType = await rl.question(`Тип (${target.type}): `);
  const newDuration = await rl.question(`Длительность (${target.duration} мин): `);
  const newNotes = await rl.question(`Заметки (${target.notes || 'нет'}): `);

  if (newTitle.trim()) target.title = newTitle.trim();
  if (newType.trim()) target.type = newType.trim();
  if (newDuration.trim() && !isNaN(Number(newDuration))) target.duration = Number(newDuration);
  if (newNotes.trim()) target.notes = newNotes.trim();

  await saveWorkouts(workouts);
  printMessage('Изменения сохранены!', 'success');
  await pause();
}

async function handleDelete() {
  clearScreen();
  printHeader('УДАЛЕНИЕ ТРЕНИРОВКИ');
  const workouts = await getWorkouts();
  printWorkoutsList(workouts);

  if (workouts.length === 0) {
    await pause();
    return;
  }

  const numStr = await rl.question('Введите номер тренировки для удаления (или 0 для отмены): ');
  const index = Number(numStr) - 1;

  if (numStr === '0') return;
  if (isNaN(index) || index < 0 || index >= workouts.length) {
    printMessage('Неверный номер тренировки.', 'error');
    await pause();
    return;
  }

  const removed = workouts.splice(index, 1);
  await saveWorkouts(workouts);

  printMessage(`Тренировка "${removed[0].title}" удалена.`, 'success');
  await pause();
}

export async function startApp() {
  while (true) {
    clearScreen();
    printHeader('WORKOUT TRACKER v1.0');
    printMenu();

    const choice = await rl.question(chalk.cyan('Ваш выбор: '));

    switch (choice.trim()) {
      case '1':
        await handleView();
        break;
      case '2':
        await handleCreate();
        break;
      case '3':
        await handleEdit();
        break;
      case '4':
        await handleDelete();
        break;
      case '0':
        clearScreen();
        console.log(chalk.green('До встречи на следующей тренировке! 💪\n'));
        rl.close();
        process.exit(0);
      default:
        printMessage('Неизвестная команда. Попробуйте снова.', 'error');
        await pause();
    }
  }
}
