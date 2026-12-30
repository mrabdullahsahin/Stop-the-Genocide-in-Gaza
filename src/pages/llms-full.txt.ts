import type { APIRoute } from 'astro';
import { n, sectionSources, stats, texts, timeline } from '../lib/data';
import { date, number } from '../lib/format';
import { absolute, homePath } from '../lib/paths';

/** The content of the site as plain Markdown, in English. */
export const GET: APIRoute = () => {
  const t = texts('en');
  const cite = (list: { label: string; url?: string }[]) => `Sources: ${list.map((s) => (s.url ? `[${s.label}](${s.url})` : s.label)).join('; ')}`;
  const { lancet, survey } = stats.studies;
  const d = stats.destruction;
  const sections = [
    ['Where things stand', `As of ${date(stats.totals.date, 'en')}:\n\n- ${n('total', 'en')} ${t.now.killed}\n- ${n('injured', 'en')} ${t.now.injured}\n- ${n('sinceCeasefire', 'en')} ${t.now.sinceCeasefire}\n- ${n('recovered', 'en')} ${t.now.recovered}\n- ${n('westBankKilled', 'en')} ${t.now.westBank}\n- ${n('children', 'en')} of the people on the list of names were under 18, ${n('infants', 'en')} of them under one year old`, cite(sectionSources('now', 'en'))],
    [t.undercount.title, `- 7 October 2023 to ${date(lancet.until, 'en')}: ${number(lancet.estimate, 'en')} estimated, ${number(lancet.ministry, 'en')} reported by the ministry\n- 7 October 2023 to ${date(survey.until, 'en')}: ${number(survey.estimate, 'en')} estimated, ${number(survey.ministry, 'en')} reported by the ministry\n\n${t.undercount.note}`, cite(sectionSources('undercount', 'en'))],
    ['The ceasefire', t.ceasefire.text, cite(sectionSources('ceasefire', 'en'))],
    [t.land.title, `- ${t.land.period0}: ${t.land.text0}\n- ${t.land.period1}: ${t.land.text1}\n- ${t.land.period2}: ${t.land.text2}\n\n${t.land.note}`, cite(sectionSources('land', 'en'))],
    [t.destruction.title, [[d.hospitalsWorking, t.destruction.hospitals], [d.schoolsUsable, t.destruction.schools], [d.householdsWithWater, t.destruction.water], [d.peopleAtHome, t.destruction.home], [d.buildingsIntact, t.destruction.buildings]].map(([v, text]) => `- ${v} in 100 ${text}`).join('\n') + `\n\n${t.destruction.waterTitle}. ${t.destruction.waterText} ${t.destruction.more}`, cite(sectionSources('destruction', 'en'))],
    ['The law', `- ${t.law.coi}: ${t.law.coiText}\n- ${t.law.amnesty}: ${t.law.amnestyText}\n- B’Tselem: ${t.law.btselemText}\n- ${t.law.icj}: ${t.law.icjText}\n\n${t.law.text}`, cite((['coi', 'amnesty', 'btselem', 'icj'] as const).flatMap((k) => sectionSources(k, 'en')))],
    [t.footer.method, `${t.footer.method1}\n\n${t.footer.method2}\n\n${t.footer.method3}`, ''],
  ].map(([title, body, sources]) => `## ${title.replace(/\.$/, '')}\n\n${body}${sources ? `\n\n${sources}` : ''}`);
  const events = timeline('en').map((e) => `### ${e.date}: ${e.title}\n\n${e.body}\n\n${cite(e.sources)}`);
  return new Response(`# ${t.site.name}\n\n> ${t.seo.homeDescription}\n\n${absolute(homePath('en'))}\n\n${sections.join('\n\n')}\n\n## ${t.history.pageTitle.replace(/\.$/, '')}\n\n${events.join('\n\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
