# Deployment

The site is static and lives on GitHub Pages. There is no server and no database.

## Branches

| Branch | For | What happens on a push |
| --- | --- | --- |
| `dev` | Daily work | CI checks it and keeps the built site as a download for 7 days |
| `main` | Production | CI checks it, builds it and publishes it |

There is no staging branch. GitHub Pages serves one site per repository, so `staging` would have no address of its own. `npm run build && npm run preview` shows exactly what will be published.

Changes go from `dev` to `main` in a pull request. Use **Create a merge commit**, not squash, so the two branches keep one history. The daily data job commits to `main`, so bring that back now and then:

```bash
git switch dev
git pull
git merge origin/main
git push
```

## Settings on GitHub, once

1. **Settings > Pages > Build and deployment > Source: GitHub Actions.** Do this before the first merge to `main`. With "Deploy from a branch" the site stays empty.
2. **Settings > General > Default branch: `main`.** Scheduled jobs run only from the default branch.
3. **Settings > Security > Private vulnerability reporting: enable.** `SECURITY.md` links to it.
4. Optional: a rule for `main` that asks for the `test` check. The data job pushes straight to `main`, so the rule must let GitHub Actions through, or the daily update fails.

## Publishing

Merge to `main`. The **Deploy** workflow takes a few minutes. To publish again without a change, run it by hand under **Actions > Deploy > Run workflow**.

To go back, revert the merge on `main` with **Revert** in the pull request.

## A custom domain

1. Buy the domain and point it to GitHub: [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).
2. Enter it under **Settings > Pages > Custom domain** and turn on **Enforce HTTPS**.
3. Run **Deploy** again. Every address, the sitemap and the embed codes follow the new domain.
4. Change the address in `README.md`, `README.tr.md`, `package.json` and `CITATION.cff`.

Do it before the embeds spread. GitHub redirects old addresses, but the fewer sites depend on that the better.

It also makes `robots.txt` and `llms.txt` work as intended. Crawlers look for them at the root of a domain, and on `github.io` that root does not belong to this repository. Until then, submit `sitemap.xml` in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters).

## Limits of GitHub Pages

- 1 GB for the site. It is about 12 MB now.
- About 100 GB of traffic a month, a soft limit. A first visit to the main page is 1 to 2 MB, so roughly 50,000 to 100,000 visits. If the site grows past that, put a CDN such as Cloudflare in front of the custom domain.
- No own HTTP headers. Embeds work because GitHub does not block iframes.
