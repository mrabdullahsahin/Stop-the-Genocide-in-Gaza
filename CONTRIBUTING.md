# Contributing

Corrections, better translations, new sources and code are all welcome. You do not need to be a developer: [open an issue](https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza/issues/new/choose) and someone will make the change.

## Rules for content

1. **Every figure has a date and every event has a source.** Prefer the original document over an article about it.
2. **Say who is counting.** Estimates are called estimates and are not added to the ministry's total.
3. **State what is disputed.** If a finding is rejected or a court has not ruled, the text says so.
4. **Protect people.** Names and ages only. No ID numbers, dates of birth, addresses or photos.
5. **Plain words.** Short sentences, no slogans in place of facts.

## Working on the code

You need Node 22.23.4 or newer and Chrome.

```bash
git clone https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza.git
cd Stop-the-Genocide-in-Gaza
git switch dev
npm install
npm run dev      # http://localhost:4321/Stop-the-Genocide-in-Gaza/
npm test         # everything CI checks
```

Share images are made only by `npm run build`, so they are missing while `npm run dev` runs.

Branch from `dev` and send the pull request to `dev`. Commit messages follow [Conventional Commits](https://www.conventionalcommits.org): `fix(map): …`, `feat(embed): …`, `data: …`, `i18n(fr): …`.

## Changing content

| To change | Edit |
| --- | --- |
| A figure | `data/stats.json` |
| A timeline event | `data/events.json` |
| The sources of a section | `data/sources.json` |
| Any other text | `src/i18n/<language>.json` |

Never type a figure into a text. Write `{total}` or another placeholder and it follows `data/stats.json` everywhere. [docs/DATA.md](docs/DATA.md) lists them. `npm run validate` finds missing translations, unknown placeholders and events without a source.

## Adding a language

1. Copy `src/i18n/en.json` to `src/i18n/<code>.json` and translate it.
2. Add the language in `src/lib/i18n.ts`: its name, direction and the address of the timeline.
3. Add the texts to every event in `data/events.json`.
4. Run `npm test` and look at both pages on a phone and on a computer.

By contributing you agree that your code is published under the MIT licence and your texts under CC BY 4.0.
