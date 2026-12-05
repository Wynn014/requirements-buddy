# Kumpleto PH — demo site

A multi-page, senior-friendly demo of **Kumpleto PH** (also known as Buildathon): a Taglish assistant for four Philippine government transactions — Passport, NBI Clearance, National ID, and Voter Registration.

This is a plain HTML, CSS, and JavaScript site. No frameworks. Fees and office addresses are always shown as placeholders: **₱___ (i-check sa official page)**. We never invent amounts.

## Languages

The home screen first asks for a language, like a kiosk: **English**, **Taglish** (recommended default), **Filipino**, or **Bisaya**. The choice is saved on this device and can be changed from the top bar.

## Pages

- `index.html` — Home: title, tagline, and a large question box
- `chat.html` — Usap: the conversation, qualifying questions, and the reply card
- `guide.html` — Gabay: one-page guide (download as a text file, or print to PDF)
- `uploads.html` — Mga kopya: photo backups, thumbnails, and a backed-up vs missing bar (saved only on this device)
- `sabay.html` — Sabay-sabay: pick two transactions and see a combined checklist, with shared items marked `(pang-dalawa ✓)`
- `about.html` — Tungkol: a short 3-minute pitch

Shared state (conversation, checklist, uploads) is kept in `localStorage` so it carries across pages. Soft copies never leave the browser.

## Open it locally

Open `index.html` in a browser, or from this folder run:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deploy

**Netlify Drop (static demo only, offline mode):** drag this folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

**Netlify with live AI (Git or CLI):** deploy this folder as a site (`netlify deploy --prod`, or connect the repo). Add an environment variable `XAI_API_KEY` in Site settings → Environment variables. The browser will call `/.netlify/functions/chat`, which holds the key on the server. Optional: `XAI_API_BASE` (default `https://api.x.ai/v1`).

**GitHub Pages (static / offline mode):** upload this folder as the Pages source (or copy these files to `docs/`). Live AI will not run there; the site uses the built-in demo engine.

To use a real API key in local testing only, paste it into `config.js` as `API_KEY` and set `MODEL` / `API_BASE` if needed. **Do not put a real API key in `config.js` on a public site** — it would be visible to anyone who views the source. Use the Netlify function and `XAI_API_KEY` instead.

If no key or proxy is configured, or the live call fails, the site falls back to the local rule-based engine and shows an **Offline demo mode** badge (vs **Live AI** when the live call works).

## Senior-friendly design

Every page follows these rules:

1. Body text is at least 18px; headings are at least 24px.
2. High contrast: dark text on light backgrounds, no light-gray-on-white (aiming for WCAG AA+).
3. Buttons and inputs are at least 48px tall.
4. Simple plain-word Taglish labels. No jargon in the interface; names are spelled out (for example “National ID,” not only “PhilSys”).
5. One main action per screen, with a single clear primary button on each page.
6. Large, obvious **Bumalik** (Back) and **Home** buttons on every page.
7. Friendly short Taglish error messages that include a next step (for example, “Hindi ko nakuha ’yan. Subukan mong i-type ulit, halimbawa: NBI clearance”). No technical error text, including when a live AI call fails.
8. Optional voice input (microphone) beside text boxes, using the Web Speech API (`fil-PH`, then `en-PH`). Hidden if the browser does not support it.
9. No pop-ups or modals, no autoplay media, and no time limits.
10. A one-tap **Tulong** button on every page reveals an inline, one-sentence explanation of that page (not a pop-up).

## Files worth knowing

- `styles.css`, `app.js` — shared design and logic
- `prompt.js` — the Kumpleto PH assistant system prompt for live chat
- `config.js` — `API_BASE`, `MODEL`, empty `API_KEY`, and `PROXY_URL`
- `netlify/functions/chat.js` — server-side proxy that uses `XAI_API_KEY`
