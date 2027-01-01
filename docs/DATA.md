# Data

Every number on the site comes from one file, [`data/stats.json`](../data/stats.json). Change it there and all eight languages, the share images, the embeds, the timeline and `llms.txt` follow with the next build.

## What updates by itself

[`update-data.yml`](../.github/workflows/update-data.yml) runs once a day and reads `totals` from [Tech for Palestine](https://data.techforpalestine.org), which publishes the reports of the Gaza Health Ministry: killed and injured in Gaza, killed in the West Bank and the date. If something changed, it commits `data/stats.json` to `main` and starts a deployment.

It stops with an error and changes nothing when a figure is missing, falls, or rises by more than 3 percent in one step. The ministry does add older deaths in batches or remove records, so this will happen. Then:

1. Look at the source and find out why the figure moved.
2. If it is right, change `data/stats.json` by hand and merge it to `main` as usual.

GitHub pauses scheduled workflows in public repositories after 60 days without activity. It sends an email first. Turn it on again under **Actions > Update data**.

## What needs a person

| Part of `stats.json` | What it is | Where to look | How often |
| --- | --- | --- | --- |
| `ceasefire` | Killed and recovered since the ceasefire, days with attacks | Gaza Health Ministry through Anadolu, Al Jazeera | weekly |
| `names` | The list of names and the cloth | [Tech for Palestine updates](https://data.techforpalestine.org/updates/) | when a new list appears |
| `land` | How much of Gaza is held | OCHA, Al Jazeera | when the line moves |
| `destruction` | Hospitals, schools, water, homes | OCHA, WHO, UNRWA | every few months |
| `boycott` | The figures on the “What you can do” page | The sources on that page. Compare the company list in `act.astro` with the [BDS guide](https://bdsmovement.net/Guide-to-BDS-Boycott) at the same time | every few months |
| `studies`, `wars`, `october7` | Studies and earlier wars | the sources on the site | rarely |

Each block has its own date. Change it together with the figure. If the source changed too, edit `data/sources.json`.

### A new list of names

```bash
pip install -r tools/requirements.txt
python tools/build_cloth.py --date 2026-12-19
npm run validate
```

This makes `public/data/names.json`, `public/data/daily-names.json` and `public/cloth.png` again and updates `names` in `stats.json`. The list also holds ID numbers and dates of birth. The tool drops them, and `.gitignore` keeps the downloaded file out. Do not work around that.

Deaths reported after the last list are added in the browser as unnamed stitches at the frayed edge, so the cloth always has one stitch per person.

### The map

`data/map-cells.json` has one row per square kilometre: `[column, row, lost before the war, lost at the ceasefire, lost now]`, with 1 for lost. The cells were rounded by hand from published maps. When the line moves, change the last number so that the cells left match `heldNowPercent`.

## Events

`data/events.json`, oldest first:

```json
{
  "id": "balfour",
  "date": "1917-11-02",
  "precision": "day",
  "era": 1,
  "sources": [{ "org": "UN", "ref": "1917–1947", "url": "https://…" }],
  "text": { "en": { "title": "…", "body": "…" }, "tr": { } }
}
```

`precision` is `day`, `month`, `year` or `long-ago`. `era` runs from 0 (before 1917) to 6 (since 2023). `org` is a key of `orgs` in `src/i18n`, or the name itself. `ref` is a year, a date or a document number. Optional: `"figure": { "value": 2251, "atLeast": false, "kind": "killed" }` shows a large figure with stitches. `kind` is `killed` or `displaced`, and `value` can also be the name of a placeholder.

## Placeholders

Use these in `src/i18n` and in the texts of events instead of typing a number.

| Placeholder | Value |
| --- | --- |
| `{total}` `{injured}` | Killed and injured in Gaza |
| `{westBankKilled}` `{westBankChildren}` | West Bank |
| `{israeliSideKilled}` | Killed on the Israeli side on 7 October 2023 |
| `{children}` `{infants}` `{adults}` `{bornBefore1948}` `{classrooms}` | From the list of names |
| `{women}` `{men}` | Women and girls, men and boys on the list, counted from `names.json` |
| `{namedRecords}` `{unnamed}` | On the list, and not yet on it |
| `{sinceCeasefire}` `{recovered}` `{daysCounted}` `{daysWithAttacks}` `{daysWithout}` | Ceasefire |
| `{heldAtCeasefire}` `{heldNow}` `{areaNow}` `{populationMillions}` | Land |
| `{hospitalsRest}` `{schoolsRest}` `{waterRest}` `{homeRest}` `{buildingsRest}` | 100 minus what is left |
| `{waterLitres}` `{universities}` `{facilities}` `{facilitiesOpen}` `{students}` `{lifeChangingPercent}` | Destruction |
| `{surveyEstimate}` `{surveyMinistry}` `{surveyLow}` `{surveyHigh}` | Lancet Global Health survey |
| `{totalsDate}` `{ceasefireDate}` `{recoveredDate}` `{daysDate}` `{namesDate}` `{mapDate}` `{destructionDate}` | Dates. `{mapDate:month}` leaves out the day |

Turkish needs suffixes that follow the spoken number: `{heldNow:poss}`, `{heldNow:gen}`, `{heldNow:loc}`. `{name}`, `{count}`, `{childCount}`, `{age}` and `{spellings}` are filled in the browser.

## Weak spots we know of

- Names in Latin letters are transliterations and can be wrong.
- The events of 1995, 2002 and November 2012 name their source without a direct link. So does the AFP count of 1,221 people killed on 7 October 2023.
- For the Second Intifada one of the sources is Wikipedia.
- The figure of 6,407 Palestinians and 308 Israelis killed from 2008 to September 2023 is OCHA's, linked through The Wire.
- Texts were translated with the help of AI. Corrections by native speakers are very welcome.
