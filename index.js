import { startApp } from './src/app.js';

startApp().catch((err) => {
  console.error('Произошла критическая ошибка:', err);
  process.exit(1);
});
