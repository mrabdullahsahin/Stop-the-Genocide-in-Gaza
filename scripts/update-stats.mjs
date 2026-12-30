/**
 * Brings the four daily totals in data/stats.json up to date from Tech for Palestine.
 * Stops with an error, and changes nothing, if a figure looks wrong. A person should look then.
 */
import { appendFile, readFile, writeFile } from 'node:fs/promises';

const SOURCE = 'https://data.techforpalestine.org/api/v3/summary.json';
const FILE = new URL('../data/stats.json', import.meta.url);
/** Largest rise we accept without a person checking, as a share of the current figure. */
const MAX_RISE = 0.03;

const response = await fetch(SOURCE, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`${SOURCE} answered ${response.status}`);
const summary = await response.json();
const stats = JSON.parse(await readFile(FILE, 'utf8'));

const next = {
  date: summary.gaza?.last_update,
  killed: summary.gaza?.killed?.total,
  injured: summary.gaza?.injured?.total,
  westBankKilled: summary.west_bank?.killed?.total,
  westBankChildren: summary.west_bank?.killed?.children,
};

const problems = [];
if (!/^\d{4}-\d{2}-\d{2}$/.test(next.date ?? '')) problems.push(`date is ${next.date}`);
else if (next.date < stats.totals.date) problems.push(`date went back from ${stats.totals.date} to ${next.date}`);
for (const [key, value] of Object.entries(next)) {
  if (key === 'date') continue;
  const current = stats.totals[key];
  if (!Number.isInteger(value)) problems.push(`${key} is ${value}`);
  else if (value < current) problems.push(`${key} fell from ${current} to ${value}`);
  else if (value > current * (1 + MAX_RISE)) problems.push(`${key} jumped from ${current} to ${value}`);
}
if (problems.length) {
  console.error(`Not updated, please check by hand:\n- ${problems.join('\n- ')}\nSource: ${SOURCE}`);
  process.exit(1);
}

const changed = Object.keys(next).some((key) => next[key] !== stats.totals[key]);
if (changed) {
  stats.totals = next;
  await writeFile(FILE, `${JSON.stringify(stats, null, 2)}\n`);
}
console.log(changed ? `Updated to ${next.date}: ${next.killed} killed, ${next.injured} injured.` : 'Already up to date.');
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\ndate=${next.date}\n`);
