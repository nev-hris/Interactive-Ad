import { defineConfig } from "vite";

export default defineConfig({
  // The site lives at https://nev-hris.github.io/GlowieWorld-Interactive-Ad/
  // so every file path needs to start with the repo name.
  // (If you rename the repo on GitHub, change this too.)
  base: "/GlowieWorld-Interactive-Ad/",
  server: {
    host: true,
  },
});
