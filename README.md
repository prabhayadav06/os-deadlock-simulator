# Deadlock Simulator

A web app that shows how operating systems avoid, detect and recover from deadlock.
React, Vite, Tailwind CSS and Motion (formerly Framer Motion) on the front end. A Node.js function on Netlify, with Netlify Blobs for storage, on the back end.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.13 or newer.

```bash
npm install
npm run dev      # open http://localhost:5173
```

`npm install` may report vulnerabilities. They are in tools used only while developing, not in the published site.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the page and the API together, and reloads when you edit |
| `npm test` | Runs the tests |
| `npm run build` | Builds the page into `dist/` |

## Put it online

From this folder, sign in once:

```bash
npx netlify-cli login
```

Upload a private preview and open the link it prints:

```bash
npx netlify-cli deploy --site os-deadlock-simulator
```

If the preview looks right, publish it to the live site:

```bash
npx netlify-cli deploy --site os-deadlock-simulator --prod
```

To undo, open the site's **Deploys** page on Netlify, pick the earlier deploy and choose **Publish deploy**.

Don't drag only the `dist` folder onto Netlify: that leaves out the API, so saved runs would stop working.

## Pages

- **Setup**: describe processes and resources, or load an example
- **Dashboard**: the whole system at a glance
- **Banker's Algorithm**: step through the search for a safe order, and save the run
- **Resource request**: ask for more, and see it granted or denied
- **Deadlock detection**: find stuck processes and see who waits for whom
- **Deadlock recovery**: compare four ways to break a deadlock
- **Resource graph**: who holds what, and who waits for what
- **Compare**: avoiding deadlock and detecting it, side by side
- **Dining Philosophers**: watch the naive strategy deadlock and two others avoid it
- **Speed test**: time Banker's Algorithm as processes are added
- **Saved runs**: open or delete your runs

## Where things are

```
src/pages/          one file per page
src/components/     reusable pieces of the page
src/lib/            detection, recovery, dining, benchmark, examples, API calls
shared/             Banker's Algorithm and input checks, used by both sides
server/runs.js      the API
netlify/functions/  connects the API to Netlify
tests/              tests for the algorithms and the API
```

## API

Every request sends an `X-Visitor-Id` header: a random ID the browser makes up on the first visit.

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/runs` | List your runs |
| POST | `/api/runs` | Save a run: `{ "name": "...", "system": { ... } }` |
| DELETE | `/api/runs/:id` | Delete a run |
