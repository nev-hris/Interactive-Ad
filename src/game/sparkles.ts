/* =========================================================
   SPARKLES – twinkling ✦ stars and the burst on the result.
   ========================================================= */

import { BlurFilter, Container, Graphics, Rectangle } from "pixi.js";

const BROWN = 0x736357;
const PINK = 0xf2a2a6;
const WHITE = 0xffffff;

/** Where one sparkle sits: x/y in % of its box, size in px, delay in seconds */
export interface SparkleSpot {
  x: number;
  y: number;
  size: number;
  delay: number;
  pink?: boolean;
}

// Around the logo on the welcome screen
export const logoSparkles: SparkleSpot[] = [
  { x: -6, y: 8, size: 18, delay: 0 },
  { x: 98, y: 18, size: 22, delay: 0.4, pink: true },
  { x: 4, y: 62, size: 12, delay: 0.9, pink: true },
  { x: 102, y: 66, size: 14, delay: 1.3 },
  { x: 50, y: -6, size: 10, delay: 0.7, pink: true },
  { x: 86, y: 96, size: 10, delay: 1.6 },
];

// To the right of the photo on the result screen
export const resultSparkles: SparkleSpot[] = [
  { x: 40, y: 14, size: 22, delay: 0, pink: true },
  { x: 72, y: 32, size: 12, delay: 0.5 },
  { x: 30, y: 50, size: 14, delay: 1, pink: true },
  { x: 66, y: 68, size: 18, delay: 0.3 },
  { x: 38, y: 86, size: 10, delay: 1.4, pink: true },
];

/** One 4-pointed star (like ✦), with an optional soft glow behind it */
function makeStar(size: number, color: number, glowColor?: number): Container {
  const radius = size * 0.42;
  const star = new Container();

  if (glowColor !== undefined) {
    const glow = new Graphics().star(0, 0, 4, radius, radius * 0.45).fill(glowColor);
    glow.filters = [new BlurFilter({ strength: 6 })];
    glow.alpha = 0.9;
    star.addChild(glow);
  }

  star.addChild(new Graphics().star(0, 0, 4, radius, radius * 0.3).fill(color));
  return star;
}

/** A group of sparkles that twinkle inside an HTML box */
export class SparkleGroup extends Container {
  private stars: { star: Container; spot: SparkleSpot }[] = [];

  constructor(spots: SparkleSpot[]) {
    super();
    for (const spot of spots) {
      const star = spot.pink ? makeStar(spot.size, PINK, PINK) : makeStar(spot.size, BROWN);
      this.addChild(star);
      this.stars.push({ star, spot });
    }
  }

  update(box: Rectangle, seconds: number): void {
    for (const { star, spot } of this.stars) {
      star.position.set(box.x + (box.width * spot.x) / 100, box.y + (box.height * spot.y) / 100);

      // 0 → 1 → 0 every 2 seconds: small & faint → big & bright → small
      const phase = (seconds - spot.delay) / 2;
      const wave = (1 - Math.cos(phase * Math.PI * 2)) / 2;
      star.scale.set(0.4 + 0.85 * wave);
      star.rotation = wave * (Math.PI / 2);
      star.alpha = 0.3 + 0.7 * wave;
    }
  }
}

/** Sparkles that fly out of the result photo */
export class SparkleBurst extends Container {
  private pieces: { star: Container; angle: number; distance: number; delay: number }[] = [];
  private startTime = -1;
  private stars = new Container();
  private photoShape = new Graphics(); // keeps the sparkles inside the photo

  constructor() {
    super();
    this.addChild(this.photoShape, this.stars);
    this.stars.mask = this.photoShape;
  }

  /** Start a new burst of 14 sparkles */
  play(seconds: number): void {
    this.stars.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.pieces = [];
    this.startTime = seconds;

    for (let i = 0; i < 14; i++) {
      const star = makeStar(18, i % 2 ? PINK : WHITE, WHITE);
      star.alpha = 0;
      this.stars.addChild(star);
      this.pieces.push({
        star,
        angle: (Math.PI * 2 * i) / 14,
        distance: 70 + Math.random() * 70,
        delay: 0.3 + Math.random() * 0.2,
      });
    }
  }

  /** photo = where the result photo is in the HTML */
  update(photo: Rectangle, seconds: number): void {
    this.photoShape.clear().roundRect(photo.x, photo.y, photo.width, photo.height, 24).fill(WHITE);
    if (this.startTime < 0) return;

    const centerX = photo.x + photo.width / 2;
    const centerY = photo.y + photo.height / 2;

    for (const piece of this.pieces) {
      // 0 → 1 over 1.2 seconds, after a small delay
      const t = Math.min(Math.max((seconds - this.startTime - piece.delay) / 1.2, 0), 1);
      const eased = 1 - Math.pow(1 - t, 4); // fast start, soft stop

      piece.star.position.set(
        centerX + Math.cos(piece.angle) * piece.distance * eased,
        centerY + Math.sin(piece.angle) * piece.distance * eased,
      );
      piece.star.scale.set(eased);
      piece.star.rotation = eased * (Math.PI / 2);
      piece.star.alpha = t > 0 ? 1 - t : 0;
    }
  }
}
