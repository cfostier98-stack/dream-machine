# The Dream Machine

A conditions first adventure travel concierge. Live weather and community
evidence sit at the centre of the purchase decision, so you go when it is on.

Built as an MVP prototype for the IMD Venture Award.

**Slogan:** When it's on, you're going.

## What is in here

A static website (plain HTML, CSS and JavaScript, no build step, no
dependencies). Every page opens directly in a browser.

| File | What it is |
|------|------------|
| `index.html` | Homepage: hero, live board, "what's happening now", three ways in |
| `find.html` | Trip finder: 7 question wizard and the Dream Score engine (kitesurf V1) |
| `whatsapp.html` | WhatsApp concierge simulator you can type into |
| `conditions.html` | Conditions Now: the social feed and Top of the World board |
| `inspire.html`, `profile.html` | Placeholders for the next build steps |
| `assets/` | Styles, scripts and the logo |
| `server.js` | A tiny local preview server (optional, for development) |
| `build-artifact.js` | Bundles the whole site into one `artifact.html` file |

All conditions, scores, prices, reports and operators are **simulated** for
demonstration. This is not a real travel service and nothing here can be booked.

## Run it locally

Just open `index.html` in a browser. Or, with Node installed, run a local
server so the pages share a proper origin:

```bash
node server.js
```

Then visit http://localhost:8788

## Hosting

The site is static, so it hosts anywhere. It is set up for GitHub Pages:
push this folder to a GitHub repository and enable Pages on the `main`
branch. `index.html` at the repo root becomes the home page.
