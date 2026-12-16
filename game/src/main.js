// Boot: build the city, honour screenshot staging, then let it breathe.
import { LanternCityGame } from "./game.js";

const canvas = document.getElementById("game");
const game = new LanternCityGame(canvas);
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

if (shot) {
  game.stageShot(shot);
  document.title = `64 Lies — ${shot}`;
} else {
  game.start();
}

// Exposed for local play-testing in devtools; harmless in the shipped game.
window.lanternCity = game;
