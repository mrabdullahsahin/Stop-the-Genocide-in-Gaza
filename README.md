<div align="center">

# StopGenocideinGAZA

**One cloth. One stitch for every person killed in Gaza.**

[Open the site](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/) · [Timeline](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/en/timeline/) · [Report an error](https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza/issues/new?template=data-correction.yml) · [Türkçe](README.tr.md)

[![CI](https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza/actions/workflows/ci.yml)
[![Deploy](https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza/actions/workflows/deploy.yml/badge.svg)](https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza/actions/workflows/deploy.yml)

![The cloth: red stitches are children, black are adults, green are people born before 1948](docs/preview.jpg)

</div>

Tatreez is the embroidery of Palestine. Here every stitch is a person: red for children, black for adults, green for those born before 14 May 1948. Scroll through the cloth, search for your own name in it, and see how many people who carried it were killed.

- **The cloth**: names and ages from the list of the Gaza Health Ministry
- **All the names**: every person on the list, with age and sex, to read, search and filter
- **What you can do**: what genocide means, what the boycott has achieved with sources, and six ways to act
- **The map**: Gaza's 365 square kilometres and what is left of them
- **The destruction**: hospitals, schools, water, homes
- **The timeline**: 50 events with a source under every one
- **Eight languages**: English, Türkçe, العربية, Deutsch, Français, Español, Italiano, Bahasa Indonesia

## Put it on your site

Nine pieces, from a full cloth to a flag ribbon for the edge of the page. Pick one [on the site](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/en/#embed) and copy the code. For example a strip for the top of every page:

```html
<iframe src="https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/en/embed/banner/" title="StopGenocideinGAZA" loading="lazy" style="border:0;position:sticky;top:0;z-index:9999;display:block;width:100%;height:55px"></iframe>
```

## Where the figures come from

The total is the count of the Gaza Health Ministry, read once a day from [Tech for Palestine](https://data.techforpalestine.org). The ministry operates under the Hamas authorities; the UN considers its figures reliable. Independent studies estimate a higher toll and are shown separately. Every figure on the site has a date and every section its sources.

The figures are open: [stats.json](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/data/stats.json), [events.json](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/data/events.json), [llms.txt](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/llms.txt). How they are kept up to date is in [docs/DATA.md](docs/DATA.md).

## Run it

Node 22.23.4 or newer, and Chrome for the share images.

```bash
npm install
npm run dev       # work on it
npm test          # types, content, build and links
npm run preview   # look at the finished build
```

It is a static [Astro](https://astro.build) site without a framework, trackers or cookies.

```
data/          figures, events, sources, map
src/i18n/      texts, one file per language
src/pages/     pages, embeds, sitemap, llms.txt
src/components sections of the main page
src/scripts/   what runs in the browser
public/        the cloth, the list of names, icons
scripts/       daily update, checks, share images
tools/         makes the cloth from a new list of names
docs/          data and deployment
```

`dev` is for work, `main` is what is online. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Help

Correct a figure, improve a translation, add a source: [CONTRIBUTING.md](CONTRIBUTING.md). Please read the [code of conduct](CODE_OF_CONDUCT.md) first.

## Licence

Code: [MIT](LICENSE). Texts and translations in `src/i18n` and `data`: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Figures and names belong to the sources named on the site. The fonts Archivo and Noto Kufi Arabic are under the SIL Open Font License.
