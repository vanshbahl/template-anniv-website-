# Anniversary Website ❤️

A small surprise website for your partner: a password screen, a playful
"choose your name" fake-out, a gallery of your photos and videos, a
"future together" book, a spin-the-wheel game, fun chat stats and a letter
in an envelope at the end.

It's plain HTML, CSS and JavaScript. No installs, no accounts, no build step.

## ✏️ Make it yours (about 20 minutes)

Everything personal lives in **one file: `config.js`**. Open it in any text
editor (VS Code, Notepad, TextEdit) and change the words between the quotes.

1. **Names and date.** Set `yourName`, `partnerName` and `anniversaryDate`.
2. **Password.** Set `password.code` to a 6-digit date only the two of you
   know, written DDMMYY (7 Aug 2025 = `070825`).
3. **Fake names.** In `identity.decoys`, swap in a few made-up or funny names.
   Your partner's real name is added automatically.
4. **Photos and videos.**
   - Delete the three `example-*.svg` files in `MEDIA/memories/`.
   - Copy your own photos and videos into `MEDIA/memories/`.
   - In `config.js`, list each one under `memories` with a caption:
     ```js
     { file: "first-date.jpg", date: "2025-07-09", caption: "The day it all started." },
     ```
   - Works with .jpg, .png, .webp, .gif, .mp4 and .mov. Keep videos short
     (under ~20 MB each) so the site loads fast on a phone.
5. **Wheel prizes.** Edit the 8 prizes under `wheel.prizes`.
6. **Stats.** Edit the numbers under `numbers`, or set
   `numbers.enabled: false` to skip that section completely.
7. **The letter.** Write your letter inside `letter.text`, between the
   backticks ( ` ).
8. **Music (optional).** Put an mp3 in `MEDIA/music/` and set
   `music: "MEDIA/music/your-song.mp3"`.

> Keep the quotes and commas exactly where they are. If the page goes blank
> after an edit, a missing quote or comma is almost always the cause.

## 👀 Preview it on your computer

Open a terminal in this folder and run one of these:

```bash
python3 -m http.server 3000
```

```bash
npx serve .
```

Then open http://localhost:3000 in your browser. Refresh after every change
to `config.js`.

## 🚀 Put it online (free)

**Easiest: Netlify Drop**
1. Go to https://app.netlify.com/drop
2. Drag this whole folder onto the page.
3. You get a link to send. Done.

**Or GitHub Pages**
1. Push this folder to a GitHub repository.
2. Repository → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Your site appears at `https://<your-username>.github.io/<repo-name>/`.

Note: on GitHub Pages, a free account needs the repository to be public, so
anyone with the link could see your photos. Netlify Drop keeps the files out
of a public repo.

## 🗺️ What's in here

```
.
├── config.js          ← the only file you need to edit
├── index.html         page layout
├── styles.css         look and animations
├── config-render.js   puts config.js text on the page
├── script.js          intro, password, name check, wheel, letter
├── memory-vault.js    photo/video gallery
├── numbers.js         "our story in numbers" section
└── MEDIA/
    ├── memories/      your photos and videos
    ├── music/         optional background song
    └── favicon/       browser-tab icon
```

## 💡 Tips

- Test the whole thing on your phone before sending it. That's where it'll be opened.
- The password screen only hides the site from casual eyes. Anyone who opens
  the source can see everything, so don't put anything truly private in it.
- The site tells search engines not to list it, but treat the link as shareable.
