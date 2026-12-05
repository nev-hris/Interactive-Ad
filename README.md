# Glowie World – Interactive Coffee Quiz Ad

A playable mobile ad that matches you with a Glowie World coffee blend based on your mood and your beauty goal.

**▶ Live demo:** https://nev-hris.github.io/GlowieWorld-Interactive-Ad/

![Glowie World interactive ad preview](docs/glowiead.webp)

## Features

- **Quiz:** pick a drink temperature/flavor and a beauty goal, and get your matching blend.
- **Personal result:** capsule photo, description and a step-by-step hot or iced recipe.
- **Animated with PixiJS:** floating capsules that fly in, follow your finger and spin when tapped, plus twinkling sparkles and a sparkle burst on the result.
- **Brewing screen:** a short loading animation before the result appears.
- **Fits any phone without scrolling,**. On desktop it is shown inside a phone frame.

## Built with

- [PixiJS](https://pixijs.com/) 8.23 – animations and effects
- [Vite](https://vite.dev/) 8.3 – development server and build
- [TypeScript](https://www.typescriptlang.org/) 6.0
- HTML & CSS – quiz screens and layout
- [Adobe Creative Suite] Photoshop, Illustrator, Dimension

## Run it locally

You need [Node.js](https://nodejs.org/) installed.

```bash
npm install
npm run dev
```

Then open the link shown in the terminal (usually http://localhost:5173/GlowieWorld-Interactive-Ad/).

Other commands:

```bash
npm run build     # check the code and build the site into dist/
npm run preview   # preview the built site
```

## Project structure

```
index.html              the page and the quiz screens
src/
  main.ts               starts the ad
  quiz.ts               quiz flow: screens, answers, result
  data/quizData.ts      drinks, beauty goals and recipes ← edit here
  game/                 PixiJS: capsules, sparkles, burst
  style.css             all styles
public/assets/          images, icons, fonts, favicons
```
