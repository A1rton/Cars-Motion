import { createInterface } from 'node:readline/promises';
import { emitKeypressEvents } from 'node:readline';
import { config } from './config.js';
import { database, migrate } from './db.js';
import { bootstrap, resetPassword } from './auth.js';
import { cleanStorage } from './storage.js';

async function secret(prompt: string) {
  if (!process.stdin.isTTY) throw new Error('Ejecutá el asistente en una terminal interactiva.');
  process.stdout.write(prompt);
  emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  return new Promise<string>((resolve, reject) => {
    let value = '';
    function done() {
      process.stdin.removeListener('keypress', onKey);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
    }
    function onKey(input: string, key: { name: string; ctrl: boolean }) {
      if (key.ctrl && key.name === 'c') { done(); reject(new Error('Operación cancelada.')); }
      else if (key.name === 'return') { done(); resolve(value); }
      else if (key.name === 'backspace') value = value.slice(0,-1);
      else if (input && !key.ctrl && !/[\x00-\x1f\x7f]/.test(input) && value.length < 128) value += input;
    }
    process.stdin.on('keypress', onKey);
  });
}

const settings = config();
const db = database(settings.DATABASE_URL);
try {
  const command = process.argv[2];
  if (command === 'migrate') await migrate(db);
  else if (command === 'clean') await cleanStorage(db, settings.STORAGE_DIR);
  else if (command === 'bootstrap' || command === 'reset-password') {
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    const name = command === 'bootstrap' ? await prompt.question('Nombre del superadministrador: ') : '';
    const email = await prompt.question('Correo administrativo: ');
    prompt.close();
    const password = await secret('Contraseña nueva (mínimo 12 caracteres, entrada oculta): ');
    const confirmation = await secret('Repetí la contraseña: ');
    if (password !== confirmation) throw new Error('Las contraseñas son diferentes.');
    if (command === 'bootstrap') await bootstrap(db, { name, email, password });
    else await resetPassword(db, email, password);
  } else throw new Error('Comando inválido.');
  console.log('Operación completada.');
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Falló la operación.');
  process.exitCode = 1;
} finally { await db.end(); }
