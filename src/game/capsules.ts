/* =========================================================
   CAPSULES – the two moving capsules on the welcome screen.
   They fly in from the sides, float, follow your finger a
   little, and spin + bounce when you tap them.
   ========================================================= */

import { BlurFilter, Container, Rectangle, Sprite, Texture } from "pixi.js";

// capsule3d.webp is 900 x 506 px and shows both capsules.
// We cut it at the gap between them, so each capsule can move on its own.
const IMAGE_WIDTH = 900;
const IMAGE_HEIGHT = 506;
const SPLIT_X = 441;

// The point each capsule turns around (in pixels of the full image)
const LEFT_CENTER = { x: 225, y: 278 };
const RIGHT_CENTER = { x: 675, y: 253 };

const SHADOW_OFFSET = 14; // how far the shadow sits below the capsules (px)

export class Capsules extends Container {
  private left: Sprite;
  private right: Sprite;
  private leftShadow: Sprite;
  private rightShadow: Sprite;

  private introStart = -1; // when the fly-in started (seconds)
  private pointerX = 0; // -1 (left) to 1 (right)
  private pointerY = 0; // -1 (top) to 1 (bottom)
  private spin = 0; // extra rotation after a tap, slowly goes back to 0
  private bounceStart = -1; // when the last tap happened (seconds)

  constructor(image: Texture) {
    super();

    // Cut the picture in two
    const leftPart = new Texture({
      source: image.source,
      frame: new Rectangle(0, 0, SPLIT_X, IMAGE_HEIGHT),
    });
    const rightPart = new Texture({
      source: image.source,
      frame: new Rectangle(SPLIT_X, 0, IMAGE_WIDTH - SPLIT_X, IMAGE_HEIGHT),
    });

    // "anchor" = the point the sprite is positioned and rotated around (0–1)
    this.left = new Sprite(leftPart);
    this.left.anchor.set(LEFT_CENTER.x / SPLIT_X, LEFT_CENTER.y / IMAGE_HEIGHT);
    this.right = new Sprite(rightPart);
    this.right.anchor.set(
      (RIGHT_CENTER.x - SPLIT_X) / (IMAGE_WIDTH - SPLIT_X),
      RIGHT_CENTER.y / IMAGE_HEIGHT,
    );

    // Soft shadows: the same pictures, coloured black, blurred and see-through
    this.leftShadow = new Sprite(leftPart);
    this.leftShadow.anchor.copyFrom(this.left.anchor);
    this.rightShadow = new Sprite(rightPart);
    this.rightShadow.anchor.copyFrom(this.right.anchor);
    const shadows = new Container();
    shadows.addChild(this.rightShadow, this.leftShadow);
    shadows.tint = 0x000000;
    shadows.alpha = 0.25;
    shadows.filters = [new BlurFilter({ strength: 8, quality: 4 })];

    // Drawing order: shadows, right capsule, left capsule (in front)
    this.addChild(shadows, this.right, this.left);
  }

  /** Start the fly-in again (when the welcome screen shows) */
  replayIntro(): void {
    this.introStart = -1;
  }

  /** Remember where the finger / mouse is (-1 to 1 on both axes) */
  setPointer(x: number, y: number): void {
    this.pointerX = x;
    this.pointerY = y;
  }

  /** Tap: spin and bounce */
  tap(seconds: number): void {
    this.spin = 360;
    this.bounceStart = seconds;
  }

  /**
   * Called every frame.
   * box = where the empty .capsules box is in the HTML,
   * seconds = time now, frames = how many 60fps frames passed.
   */
  update(box: Rectangle, seconds: number, frames: number): void {
    if (this.introStart < 0) this.introStart = seconds;

    // Size the picture to fit the box
    const size = box.width / IMAGE_WIDTH;

    // Fly-in: goes from 0 to 1 during the first second
    const intro = Math.min(seconds - this.introStart, 1);
    const eased = 1 - Math.pow(1 - intro, 3); // starts fast, ends slow
    const flyIn = (1 - eased) * 160; // px still to travel

    this.spin *= Math.pow(0.94, frames); // spin slows down

    // Left capsule
    const lx = -flyIn + this.pointerX * -10;
    const ly = Math.sin(seconds * 1.6) * 8 + this.pointerY * 6;
    const lr = Math.sin(seconds * 1.2) * -6 - this.spin;
    this.placeCapsule(this.left, this.leftShadow, LEFT_CENTER, size, lx, ly, lr);

    // Right capsule (different timing so they don't move together)
    const rx = flyIn + this.pointerX * 14;
    const ry = Math.sin(seconds * 1.6 + 1.8) * 10 + this.pointerY * -6;
    const rr = Math.sin(seconds * 1.1 + 1) * 6 + this.spin;
    this.placeCapsule(this.right, this.rightShadow, RIGHT_CENTER, size, rx, ry, rr);

    // The whole group squashes and stretches from its middle after a tap
    this.pivot.set(box.width / 2, box.height / 2);
    this.position.set(box.x + box.width / 2, box.y + box.height / 2);
    const [scaleX, scaleY] = bounceScale(seconds - this.bounceStart);
    this.scale.set(scaleX, scaleY);
  }

  private placeCapsule(
    capsule: Sprite,
    shadow: Sprite,
    center: { x: number; y: number },
    size: number,
    offsetX: number,
    offsetY: number,
    degrees: number,
  ): void {
    capsule.position.set(center.x * size + offsetX, center.y * size + offsetY);
    capsule.rotation = (degrees * Math.PI) / 180;
    capsule.scale.set(size);

    shadow.position.set(capsule.x, capsule.y + SHADOW_OFFSET);
    shadow.rotation = capsule.rotation;
    shadow.scale.set(size);
  }
}

// Squash & stretch after a tap: [scaleX, scaleY] over 0.6 seconds
// (the same steps as the old CSS "bounce" animation)
function bounceScale(timeSinceTap: number): [number, number] {
  const progress = timeSinceTap / 0.6;
  if (timeSinceTap < 0 || progress >= 1) return [1, 1];

  const steps: [number, number, number][] = [
    // [progress, scaleX, scaleY]
    [0, 1, 1],
    [0.35, 1.12, 0.9],
    [0.65, 0.95, 1.06],
    [1, 1, 1],
  ];
  for (let i = 0; i < steps.length - 1; i++) {
    const [p1, x1, y1] = steps[i];
    const [p2, x2, y2] = steps[i + 1];
    if (progress <= p2) {
      const t = (progress - p1) / (p2 - p1);
      const smooth = t * t * (3 - 2 * t); // ease in and out
      return [x1 + (x2 - x1) * smooth, y1 + (y2 - y1) * smooth];
    }
  }
  return [1, 1];
}
