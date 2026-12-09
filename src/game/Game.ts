/* =========================================================
   GAME – the PixiJS part of the ad.
   One see-through canvas lies over the whole phone screen.
   Every frame we look up where the matching HTML boxes are
   (e.g. the empty .capsules box) and draw on top of them,
   so the moving parts always line up with the layout.
   ========================================================= */

import { Application, Assets, Rectangle, type Texture } from "pixi.js";
import { asset } from "../asset";
import { Capsules } from "./capsules";
import { SparkleBurst, SparkleGroup, logoSparkles, resultSparkles } from "./sparkles";

export class Game {
  private app = new Application();
  private capsules: Capsules | null = null;
  private logoStars = new SparkleGroup(logoSparkles);
  private resultStars = new SparkleGroup(resultSparkles);
  private burst = new SparkleBurst();

  // The HTML elements the game follows
  private welcomeScreen!: HTMLElement;
  private resultScreen!: HTMLElement;
  private capsuleBox!: HTMLElement;
  private logoBox!: HTMLElement;
  private resultPod!: HTMLElement;
  private resultPhoto!: HTMLElement;
  private resultSparkleBox!: HTMLElement;

  async start(phone: HTMLElement): Promise<void> {
    this.welcomeScreen = find("#screen-welcome");
    this.resultScreen = find("#screen-result");
    this.capsuleBox = find("#capsules");
    this.logoBox = find(".welcome__logo-wrap");
    this.resultPod = find(".result__pod");
    this.resultPhoto = find(".result__frame");
    this.resultSparkleBox = find(".result__sparkles");

    // Create the canvas, the same size as the phone screen
    await this.app.init({
      resizeTo: phone,
      backgroundAlpha: 0, // see-through
      antialias: true,
      resolution: Math.min(window.devicePixelRatio, 2), // sharp on phones
      autoDensity: true,
    });
    this.app.canvas.classList.add("game-canvas");
    phone.appendChild(this.app.canvas);

    // Load the capsule picture and build the scene
    const capsuleImage = await Assets.load<Texture>(asset("capsule3d.webp"));
    this.capsules = new Capsules(capsuleImage);
    this.app.stage.addChild(this.logoStars, this.capsules, this.resultStars, this.burst);

    // Finger / mouse position: -1 to 1 across the phone
    phone.addEventListener("pointermove", (event) => {
      const box = phone.getBoundingClientRect();
      this.capsules?.setPointer(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        ((event.clientY - box.top) / box.height) * 2 - 1,
      );
    });

    // Tap the capsules: spin and bounce
    this.capsuleBox.addEventListener("click", () => this.capsules?.tap(now()));

    // Run update() every frame
    this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
  }

  /** Called by the quiz when the welcome screen shows again */
  replayIntro(): void {
    this.capsules?.replayIntro();
  }

  /** Called by the quiz when the result screen shows */
  sparkleBurst(): void {
    this.burst.play(now());
  }

  private update(frames: number): void {
    const seconds = now();

    // Welcome screen: logo sparkles + capsules fade along with the screen
    const welcomeOpacity = opacityOf(this.welcomeScreen);
    this.logoStars.alpha = welcomeOpacity;
    this.logoStars.visible = welcomeOpacity > 0.01;
    if (this.logoStars.visible) this.logoStars.update(this.boxOf(this.logoBox), seconds);

    if (this.capsules) {
      this.capsules.alpha = welcomeOpacity;
      this.capsules.visible = this.logoStars.visible;
      if (this.capsules.visible) this.capsules.update(this.boxOf(this.capsuleBox), seconds, frames);
    }

    // Result screen: side sparkles + burst
    const resultOpacity = opacityOf(this.resultScreen) * opacityOf(this.resultPod);
    for (const layer of [this.resultStars, this.burst]) {
      layer.alpha = resultOpacity;
      layer.visible = resultOpacity > 0.01;
    }
    if (this.resultStars.visible) {
      this.resultStars.update(this.boxOf(this.resultSparkleBox), seconds);
      this.burst.update(this.boxOf(this.resultPhoto), seconds);
    }
  }

  /** Where an HTML element is, in canvas pixels */
  private boxOf(element: HTMLElement): Rectangle {
    const box = element.getBoundingClientRect();
    const canvas = this.app.canvas.getBoundingClientRect();
    // The desktop phone frame zooms in slightly when the page opens,
    // so convert from screen pixels to canvas pixels
    const zoom = canvas.width / this.app.screen.width || 1;
    return new Rectangle(
      (box.left - canvas.left) / zoom,
      (box.top - canvas.top) / zoom,
      box.width / zoom,
      box.height / zoom,
    );
  }
}

/* ---------- small helpers ---------- */

function find(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Missing ${selector} in index.html`);
  return element;
}

// How see-through an element is right now (0–1), including CSS animations
function opacityOf(element: HTMLElement): number {
  return Number(getComputedStyle(element).opacity);
}

// Time in seconds
function now(): number {
  return performance.now() / 1000;
}
