import { meshAutomationInventory } from './inventory.mjs';

export async function run(argv = []) {
  if (argv[3] !== 'list') throw new Error('Usage: user-automations list');
  const root = process.env.TR_PACKAGE_ROOT;
  if (!root) throw new Error('TR_PACKAGE_ROOT is required');
  process.stdout.write(`${JSON.stringify(await meshAutomationInventory(root))}\n`);
}

export default run;
