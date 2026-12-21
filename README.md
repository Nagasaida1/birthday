# Happy Birthday, Hari ❤️

An interactive birthday surprise built with React, Vite, TypeScript, Tailwind CSS v4, GSAP, Framer Motion and Lucide icons.

## Run it

```bash
npm install
npm run dev       # local dev server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
```

`dist/` is a static site, so you can deploy it to Netlify, Vercel, GitHub Pages or Cloudflare Pages as-is.

## Edit the words

All the text (her name, the letter, the gift-card note and the tree's wishes) is in `src/content.ts`.

## What's inside

| Section | File |
| --- | --- |
| Opening screen with the gift box | `src/components/Landing.tsx`, `GiftBox.tsx` |
| "Happy Birthday" with confetti, balloons and a cake you can blow out | `Celebration.tsx`, `Cake.tsx`, `Balloons.tsx` |
| The letter with a typing animation | `Message.tsx` |
| The heart tree: tap the heart, watch it grow, tap the tree for wishes | `HeartTree.tsx` |
| The flip-open gift card | `Surprise.tsx` |
| Closing note and "Celebrate again" | `Finale.tsx` |
| Canvas particles, confetti, tap hearts | `ParticleCanvas.tsx`, `lib/confetti.ts`, `lib/hearts.ts` |
| Background music | `lib/music.ts`, `MusicToggle.tsx` |

The music is an original romantic piano piece generated in the browser with the Web Audio API, so it is royalty-free and needs no audio file. It only plays after she taps the music button. On iPhone, the ringer/silent switch must be off for web audio to be heard.

### Using your own song instead

Put an MP3 named `music.mp3` in the `public/` folder and rebuild. The music button will play it (looping, with a gentle fade in and out) instead of the built-in piece. Only use a track you have the right to share, for example one you bought for personal use or a royalty-free track.

Animations respect the "reduce motion" setting on her device.
