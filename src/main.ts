import * as PIXI from "pixi.js";
(window as any).PIXI = PIXI;

import { SlotGame } from "./SlotGame";

const canvas = document.getElementById("gameCanvas") as HTMLCanvasElement;
const game = new SlotGame(canvas);
game.start();
