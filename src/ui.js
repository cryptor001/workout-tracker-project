import chalk from 'chalk';

export function clearScreen() {
  console.clear();
}

export function printHeader(title) {
  const line = '═'.repeat(50);
  console.log(chalk.cyan(`╔${line}╗`));
  console.log(chalk.cyan('║') + chalk.bold.white(title.padStart(25 + title.length / 2).padEnd(50)) + chalk.cyan('║'));
  console.log(chalk.cyan(`╚${line}╝\n`));
}

export function printMenu() {
  console.log(chalk.yellow('Выберите действие:'));
  console.log(`  ${chalk.green('[1]')} 📋 Показать все тренировки`);
  console.log(`  ${chalk.green('[2]')} ➕ Добавить новую тренировку`);
  console.log(`  ${chalk.green('[3]')} ✏️  Изменить тренировку`);
  console.log(`  ${chalk.green('[4]')} 🗑️  Удалить тренировку`);
  console.log(`  ${chalk.red('[0]')} 🚪 Выход\n`);
}

export function printWorkoutsList(workouts) {
  if (workouts.length === 0) {
    console.log(chalk.gray('📭 Список тренировок пока пуст.\n'));
    return;
  }

  workouts.forEach((w, index) => {
    console.log(
      `${chalk.bold.cyan(`#${index + 1}`)} | ${chalk.bold.white(w.title)} ` +
      `${chalk.gray(`(${w.date})`)}`
    );
    console.log(`   Тип: ${chalk.yellow(w.type)} | Длительность: ${chalk.green(w.duration + ' мин.')}`);
    if (w.notes) {
      console.log(`   Заметка: ${chalk.italic.gray(w.notes)}`);
    }
    console.log(chalk.gray('─'.repeat(50)));
  });
  console.log('');
}

export function printMessage(text, type = 'info') {
  if (type === 'success') console.log(chalk.green(`\n✅ ${text}\n`));
  else if (type === 'error') console.log(chalk.red(`\n❌ ${text}\n`));
  else console.log(chalk.blue(`\nℹ️  ${text}\n`));
}
