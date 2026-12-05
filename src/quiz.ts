/* =========================================================
   QUIZ FLOW – the HTML screens and what happens when you tap.
   The data lives in data/quizData.ts,
   the moving PixiJS parts live in game/.
   ========================================================= */

import {
  drinks,
  benefits,
  recipes,
  tempIcons,
  brewingMessages,
  SHOP_URL,
  type Drink,
  type Benefit,
} from "./data/quizData";
import { asset } from "./asset";
import type { Game } from "./game/Game";

export type ScreenName = "welcome" | "q1" | "q2" | "brewing" | "result";

// Finds an element by its id (and gives a clear error if it's missing)
function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id} in index.html`);
  return element as T;
}

export function startQuiz(game: Game): void {
  const phone = byId("phone");
  const toast = byId("toast");

  // The user's answers
  let chosenDrink: Drink | null = null;
  let chosenBenefit: Benefit | null = null;
  let toastTimer = 0;

  /* ---------- Switching screens ---------- */

  function showScreen(name: ScreenName): void {
    const current = document.querySelector<HTMLElement>(".screen.is-active");
    const next = byId(`screen-${name}`);

    if (current) {
      current.classList.remove("is-active");
      current.classList.add("is-leaving");
      setTimeout(() => current.classList.remove("is-leaving"), 450);
    }

    next.classList.add("is-active");
    phone.dataset.screen = name; // CSS uses this to hide/show the logo header

    if (name === "welcome") game.replayIntro(); // capsules fly in again
    if (name === "q1") renderDrinks();
    if (name === "q2") renderBenefits();
  }

  /* ---------- Answer buttons ---------- */

  function createOption(
    label: string,
    iconFile: string,
    iconClass: string,
    index: number,
    onPick: () => void,
  ): HTMLButtonElement {
    const button = document.createElement("button");
    button.className = "option";
    button.style.setProperty("--i", String(index)); // for the staggered entrance
    button.innerHTML = `<img class="${iconClass}" src="${asset(iconFile)}" alt=""><span>${label}</span>`;

    button.addEventListener("click", () => {
      button.parentElement
        ?.querySelectorAll(".option")
        .forEach((option) => option.classList.remove("is-selected"));
      button.classList.add("is-selected");
      setTimeout(onPick, 550); // short pause so you see your choice
    });

    return button;
  }

  function renderDrinks(): void {
    const list = byId("options-drinks");
    list.innerHTML = "";
    drinks.forEach((drink, i) => {
      list.appendChild(
        createOption(drink.name, tempIcons[drink.temp], "icon--white", i, () => {
          chosenDrink = drink;
          showScreen("q2");
        }),
      );
    });
  }

  function renderBenefits(): void {
    const list = byId("options-benefits");
    list.innerHTML = "";
    benefits.forEach((benefit, i) => {
      list.appendChild(
        createOption(benefit.name, benefit.icon, "", i, () => {
          chosenBenefit = benefit;
          startBrewing();
        }),
      );
    });
  }

  /* ---------- Brewing, then the result ---------- */

  function startBrewing(): void {
    if (!chosenDrink) return;
    new Image().src = asset(chosenDrink.image); // start loading the photo now

    showScreen("brewing");
    const text = byId("brewing-text");
    let step = 0;
    text.textContent = brewingMessages[0];

    const timer = setInterval(() => {
      step++;
      if (step < brewingMessages.length) {
        text.textContent = brewingMessages[step];
      } else {
        clearInterval(timer);
        showResult();
      }
    }, 800);
  }

  function showResult(): void {
    if (!chosenDrink || !chosenBenefit) return;
    const drink = chosenDrink;
    const benefit = chosenBenefit;
    const warmth = drink.temp === "hot" ? "A warm" : "An iced";

    byId("result-title").textContent = drink.name;
    byId("result-subtitle").textContent = `+ ${benefit.name} glow boost`;
    byId("result-desc").textContent =
      `${warmth}, ${drink.taste} cup with ${benefit.name} ${benefit.perk}.`;

    // Icons of the two answers, next to the photo
    const tempIcon = byId<HTMLImageElement>("result-icon-temp");
    tempIcon.src = asset(tempIcons[drink.temp]);
    tempIcon.alt = drink.temp === "hot" ? "Hot drink" : "Iced drink";
    const benefitIcon = byId<HTMLImageElement>("result-icon-benefit");
    benefitIcon.src = asset(benefit.icon);
    benefitIcon.alt = benefit.name;

    const photo = byId<HTMLImageElement>("result-img");
    photo.src = asset(drink.image);
    photo.alt = `${drink.name} Glowie World capsule`;

    const steps = byId("result-steps");
    steps.innerHTML = "";
    recipes[drink.temp].forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line.replace("{topping}", drink.topping);
      steps.appendChild(li);
    });

    showScreen("result");
    game.sparkleBurst(); // PixiJS sparkles fly out of the photo
  }

  /* ---------- Small helpers ---------- */

  function showToast(message: string): void {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3000);
  }

  function restart(): void {
    chosenDrink = null;
    chosenBenefit = null;
    showScreen("welcome");
  }

  /* ---------- Button clicks ---------- */

  byId("start-btn").addEventListener("click", () => showScreen("q1"));
  byId("restart-btn").addEventListener("click", restart);
  byId("nav-home").addEventListener("click", restart);

  byId("cta-btn").addEventListener("click", () => {
    if (SHOP_URL === "#") {
      showToast(`✨ This is a demo – the ${chosenDrink?.name} shop page doesn't exist yet.`);
    } else {
      window.open(SHOP_URL, "_blank");
    }
  });
}
