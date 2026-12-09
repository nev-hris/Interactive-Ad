/* =========================================================
   START HERE – this file starts the ad.
   ========================================================= */

import "./style.css";
import { Game } from "./game/Game";
import { startQuiz } from "./quiz";

const game = new Game();

// The quiz screens work straight away…
startQuiz(game);

// …while PixiJS loads the capsules and starts the animations
game.start(document.getElementById("phone")!);
