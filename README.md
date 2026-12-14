# GoPathshala

Go programming lessons, data-structure exercises, concurrency examples, and mock interviews. The deployed site is [gopathshala.pages.dev](https://gopathshala.pages.dev/).

## Project layout

| Path | Contents |
| --- | --- |
| `site/index.html` | Course homepage and navigation |
| `site/learn/` | Full lessons |
| `site/topics/` | Engineering deep dives |
| `site/go-study-plan/` | 12-week Zero-to-Hero course |
| `site/practice/`, `site/interview/`, `site/questions/` | Exercises, mock interviews, and Q&A |
| `site/search/`, `site/roadmap/` | Search and learning roadmap |
| `site/shikshak/` | GoShikshak chatbot interface |
| `site/_worker.js`, `site/_routes.json` | Pages Worker and backend routes |
| `site/robots.txt`, `site/sitemap.xml`, `site/ads.txt` | Crawler settings, canonical URL inventory, and publisher record |
| `scripts/check-site.mjs` | Site structure and sitemap checks |

## Run locally

Use Node.js 22 or later. Run these commands from the repository root.

```sh
node scripts/check-site.mjs
npx wrangler pages dev site
```

The lessons are readable without service credentials. Configure these bindings in your Pages project to enable the optional integrations.

| Binding | Purpose |
| --- | --- |
| `FIREBASE_API_KEY` | Firebase Authentication, including password reset |
| `FIREBASE_PROJECT_ID` | Firebase project backing account progress |
| `AI` | Workers AI binding for GoShikshak |
| `ADSENSE_PUBLISHER_ID` | Optional publisher ID used by the Worker when serving ads.txt |
| `ASSETS` | Static asset binding supplied by Pages |

Enable email/password authentication and configure Firestore rules so each authenticated user can access only their own progress. Keep environment credentials out of Git. The existing ads.txt and sitemap refer to the production site. Update them and the HTML canonical URLs before deploying under another domain.

## Deploy

The current site uses Cloudflare Pages Direct Upload. Push this source to GitHub to version it, then deploy the `site/` directory to the existing Pages project.

```sh
npx wrangler pages deploy site --project-name gopathshala --branch main
```

To deploy from the dashboard, ZIP the **contents** of `site/` with `index.html` at the archive root. The repository ZIP includes the README and checks, so use the deployable directory inside it.

## Push to GitHub

Create an empty repository, open a terminal in this directory, and run:

```sh
git init -b main
git add .
git commit -m "Initial GoPathshala release"
git remote add origin https://github.com/YOUR-USERNAME/gopathshala.git
git push -u origin main
```
