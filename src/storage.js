import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve('data');
const FILE_PATH = path.join(DATA_DIR, 'workouts.json');

async function ensureFile() {
  try {
    await fs.access(FILE_PATH);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(FILE_PATH, '[]', 'utf-8');
  }
}

export async function getWorkouts() {
  await ensureFile();
  const data = await fs.readFile(FILE_PATH, 'utf-8');
  return JSON.parse(data);
}

export async function saveWorkouts(workouts) {
  await ensureFile();
  await fs.writeFile(FILE_PATH, JSON.stringify(workouts, null, 2), 'utf-8');
}
