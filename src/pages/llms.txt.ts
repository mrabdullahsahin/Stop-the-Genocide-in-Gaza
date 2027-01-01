import type { APIRoute } from 'astro';
import { eventRecords, n, stats, texts } from '../lib/data';
import { date } from '../lib/format';
import { langs, languages } from '../lib/i18n';
import { absolute, actPath, homePath, namesPath, repository, timelinePath } from '../lib/paths';

/** Guide for language models, in the format of llmstxt.org. */
export const GET: APIRoute = () => {
  const t = texts('en');
  const pages = (page: typeof homePath, what: string) => langs.map((l) => `- [${languages[l]}](${absolute(page(l))}): ${what}`).join('\n');
  return new Response(`# ${t.site.name}

> ${t.seo.homeDescription} Published in ${langs.length} languages. Figures as of ${date(stats.totals.date, 'en')}: ${n('total', 'en')} killed and ${n('injured', 'en')} wounded in Gaza.

Notes for anyone quoting this site:

- The total comes from the Gaza Health Ministry through Tech for Palestine. The ministry operates under the Hamas authorities; the UN considers its figures reliable. People under the rubble and deaths from hunger and disease are not included.
- Independent studies in The Lancet and The Lancet Global Health estimate a higher toll. The site shows them separately and does not add them to the total.
- The UN Commission of Inquiry, Amnesty International and B’Tselem concluded that Israel is committing genocide. Israel rejects this. The International Court of Justice has not yet ruled on the question.
- Every figure has a date and every event has a source. Quote both, and cite the original source where you can.

## Data

- [All content in one file](${absolute('llms-full.txt')}): the main figures and the complete timeline in English, with sources
- [Figures](${absolute('data/stats.json')}): every number on the site with its date, JSON
- [Timeline](${absolute('data/events.json')}): ${eventRecords.length} events in ${langs.length} languages with sources, JSON

## Main page

${pages(homePath, 'the cloth, the map, the destruction, the law')}

## Timeline

${pages(timelinePath, 'the history of Palestine with a source under every event')}

## All the names

${pages(namesPath, 'name, age and sex of every person on the list of the Gaza Health Ministry, searchable')}

## What you can do

${pages(actPath, 'what genocide means, the recorded effects of the boycott with sources, and ways to act')}

## Project

- [Source code and method](${repository}): how the figures are collected and how to report an error
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
