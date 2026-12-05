// Turns a file name like "logo.png" into its full path,
// e.g. "/GlowieWorld-Interactive-Ad/assets/logo.png" on GitHub Pages.
// (BASE_URL comes from "base" in vite.config.ts)
export function asset(fileName: string): string {
  return `${import.meta.env.BASE_URL}assets/${fileName}`;
}
