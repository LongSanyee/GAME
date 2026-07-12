import { GameSimulationManager } from "./core/GameSimulationManager.js";

const canvas = document.getElementById("gameCanvas");
const game = new GameSimulationManager(canvas);
game.start();
