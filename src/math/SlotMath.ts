import { GAME_CONFIG } from "../config/gameConfig";

export interface SymbolConfig {
  id: number;
  name: string;
  spineName: string;
}

export const SYMBOLS: SymbolConfig[] = [
  { id: 0, name: "Cash", spineName: "Cash Value-regular" },
  { id: 1, name: "HP1", spineName: "HP1" },
  { id: 2, name: "HP2", spineName: "HP2" },
  { id: 3, name: "HP3", spineName: "RG_HP3" },
  { id: 4, name: "HP4", spineName: "HP4" },
  { id: 5, name: "A", spineName: "A" },
  { id: 6, name: "K", spineName: "K" },
  { id: 7, name: "Q", spineName: "Q" },
  { id: 8, name: "J", spineName: "J" },
  { id: 9, name: "10", spineName: "10" },
  { id: 10, name: "Scatter", spineName: "Scatter Regular" },
  { id: 11, name: "Wild", spineName: "LG_Wild" },
];

export interface PaylineWin {
  lineIndex: number;
  symbolId: number;
  count: number;
  payout: number;
  positions: Array<[number, number]>; // [reelIndex, rowIndex]
}

export interface SpinEvaluation {
  totalWin: number;
  winningLines: PaylineWin[];
}


export const PAYLINES: number[][] = [
  [1, 1, 1, 1, 1], // Line 1: Middle row
  [0, 0, 0, 0, 0], // Line 2: Top row
  [2, 2, 2, 2, 2], // Line 3: Bottom row
  [0, 1, 2, 1, 0], // Line 4: V-shape
  [2, 1, 0, 1, 2], // Line 5: Inverted V-shape
  [0, 0, 1, 0, 0], // Line 6: Top dip
  [2, 2, 1, 2, 2], // Line 7: Bottom peak
  [1, 0, 0, 0, 1], // Line 8: Top arch
  [1, 2, 2, 2, 1], // Line 9: Bottom arch
  [0, 1, 1, 1, 0], // Line 10: Shallow V
  [2, 1, 1, 1, 2], // Line 11: Shallow inverted V
  [1, 0, 1, 0, 1], // Line 12: Top-mid zigzag
  [1, 2, 1, 2, 1], // Line 13: Bot-mid zigzag
  [0, 1, 0, 1, 0], // Line 14: Top zigzag
  [2, 1, 2, 1, 2], // Line 15: Bottom zigzag
  [0, 0, 1, 2, 2], // Line 16: Diagonal down
  [2, 2, 1, 0, 0], // Line 17: Diagonal up
  [1, 0, 1, 2, 1], // Line 18: Wave up-down
  [1, 2, 1, 0, 1], // Line 19: Wave down-up
  [0, 2, 0, 2, 0], // Line 20: Deep zigzag
];


export const SYMBOL_PAYOUTS: Record<number, Record<number, number>> = {
  0: { 3: 50, 4: 150, 5: 500 },  // Cash Value-regular
  1: { 3: 25, 4: 80, 5: 250 },   // HP1
  2: { 3: 20, 4: 60, 5: 200 },   // HP2
  3: { 3: 15, 4: 45, 5: 150 },   // RG_HP3
  4: { 3: 15, 4: 40, 5: 120 },   // HP4
  5: { 3: 10, 4: 25, 5: 80 },    // A
  6: { 3: 8, 4: 20, 5: 60 },     // K
  7: { 3: 8, 4: 20, 5: 60 },     // Q
  8: { 3: 5, 4: 15, 5: 40 },     // J
  9: { 3: 5, 4: 15, 5: 40 },     // 10
  10: { 3: 30, 4: 100, 5: 300 }, // Scatter Regular
  11: { 3: 40, 4: 120, 5: 400 }, // LG_Wild
};


export const REEL_STRIPS: number[][] = [
  [
    5, 11, 2, 8, 0, 6, 10, 4, 7, 1, 9, 5, 3, 0, 8, 6, 2, 11, 7, 4, 10, 1, 5, 9, 0,
    3, 6, 8, 2, 7, 4, 0, 1, 5, 10, 9, 3, 6, 11, 7, 2, 8, 0, 4, 5, 1, 3, 6, 7, 8,
  ],
  [
    6, 1, 8, 4, 11, 5, 9, 2, 0, 7, 3, 6, 8, 5, 1, 4, 7, 9, 0, 2, 6, 11, 5, 8, 3,
    7, 4, 1, 6, 9, 0, 2, 5, 8, 7, 3, 4, 6, 11, 9, 1, 0, 5, 7, 8, 2, 3, 6, 4, 9,
  ],
  [
    7, 2, 5, 10, 0, 8, 11, 3, 6, 1, 9, 4, 7, 5, 0, 2, 8, 6, 10, 3, 4, 1, 7, 9, 5,
    11, 0, 6, 8, 2, 3, 7, 4, 5, 10, 1, 9, 6, 0, 8, 11, 2, 7, 3, 5, 4, 6, 1, 8, 7,
  ],
  [
    8, 5, 2, 9, 11, 0, 6, 3, 7, 1, 4, 8, 5, 6, 9, 2, 0, 7, 3, 1, 6, 11, 4, 8, 5,
    7, 9, 2, 0, 6, 3, 8, 1, 4, 5, 7, 9, 6, 11, 2, 0, 8, 5, 3, 7, 4, 1, 6, 9, 8,
  ],
  [
    9, 6, 10, 3, 7, 11, 0, 5, 2, 8, 4, 1, 6, 9, 7, 3, 0, 5, 10, 8, 2, 4, 6, 1, 7,
    11, 5, 8, 0, 3, 9, 6, 2, 4, 10, 7, 1, 5, 8, 0, 11, 6, 3, 7, 2, 5, 4, 8, 6, 7,
  ],
];

export const FREE_SPIN_REEL_STRIPS: number[][] = [
  [
    0, 11, 5, 2, 1, 6, 0, 4, 7, 3, 11, 8, 5, 2, 9, 0, 1, 6, 4, 7, 11, 3, 5, 8, 0,
    2, 1, 6, 9, 4, 7, 0, 3, 11, 5, 8, 2, 1, 6, 4, 7, 0, 9, 3, 5, 8, 1, 2, 6, 7,
  ],
  [
    1, 6, 11, 0, 4, 7, 2, 5, 8, 3, 9, 1, 11, 6, 0, 4, 7, 2, 5, 8, 3, 1, 11, 6, 9,
    0, 4, 7, 2, 5, 8, 3, 1, 6, 11, 0, 4, 7, 2, 5, 9, 8, 3, 1, 6, 0, 4, 7, 2, 5,
  ],
  [
    2, 7, 0, 11, 5, 3, 8, 1, 6, 4, 9, 2, 7, 11, 0, 5, 3, 8, 1, 6, 4, 2, 11, 7, 0,
    9, 5, 3, 8, 1, 6, 4, 2, 7, 11, 0, 5, 3, 8, 1, 9, 6, 4, 2, 7, 0, 5, 3, 8, 1,
  ],
  [
    3, 8, 1, 6, 11, 4, 7, 0, 5, 2, 9, 3, 8, 1, 11, 6, 4, 7, 0, 5, 2, 3, 8, 11, 1,
    6, 9, 4, 7, 0, 5, 2, 3, 8, 1, 11, 6, 4, 7, 0, 5, 9, 2, 3, 8, 1, 6, 4, 7, 0,
  ],
  [
    4, 5, 2, 1, 6, 11, 0, 7, 3, 8, 9, 4, 5, 2, 1, 11, 6, 0, 7, 3, 8, 4, 5, 2, 11,
    1, 6, 9, 0, 7, 3, 8, 4, 5, 2, 1, 11, 6, 0, 7, 3, 8, 9, 4, 5, 2, 1, 6, 0, 7,
  ],
];

export class SlotMath {
  //generates a  5x3 grid by randomly selecting from each reels of the reel strip
  public static generateSpinResult(isFreeSpin = false): number[][] {
    const strips = isFreeSpin ? FREE_SPIN_REEL_STRIPS : REEL_STRIPS;
    const grid: number[][] = [];
    for (const strip of strips) {
      const stopIndex = Math.floor(Math.random() * strip.length);
      const reelColumn: number[] = [];

      for (let row = 0; row < GAME_CONFIG.numRows; row++) {
        reelColumn.push(strip[(stopIndex + row) % strip.length]);
      }
      grid.push(reelColumn);
    }
    return grid;
  }

  /**
   * Returns true if Scatter (id 10) appears on reels 1, 3, and 5 (indices 0, 2, 4).
   */
  public static hasScatterTrigger(grid: number[][]): boolean {
    const scatterId = GAME_CONFIG.scatterSymbolId;
    return (
      grid[0].includes(scatterId) &&
      grid[2].includes(scatterId) &&
      grid[4].includes(scatterId)
    );
  }
  public static evaluateSpin(
    grid: number[][],
    betAmount: number
  ): SpinEvaluation {
    const winningLines: PaylineWin[] = [];
    const betPerLine = betAmount / PAYLINES.length;
    let totalWin = 0;

    const WILD_ID = 11;
    const SCATTER_ID = GAME_CONFIG.scatterSymbolId;

    for (let lineIndex = 0; lineIndex < PAYLINES.length; lineIndex++) {
      const line = PAYLINES[lineIndex];

      // Check pure  Wilds (3, 4, or 5 of wild)
      const wildPositions: Array<[number, number]> = [];
      for (let reel = 0; reel < grid.length; reel++) {
        const row = line[reel];
        if (grid[reel][row] === WILD_ID) {
          wildPositions.push([reel, row]);
        } else {
          break;
        }
      }
      const wildMultiplier = SYMBOL_PAYOUTS[WILD_ID]?.[wildPositions.length] ?? 0;

      //  Find first non-Wild symbol to substitute for (excluding Scatter)
      let targetSymbol: number | undefined;
      for (let reel = 0; reel < grid.length; reel++) {
        const sym = grid[reel][line[reel]];
        if (sym !== WILD_ID) {
          targetSymbol = sym;
          break;
        }
      }

      const subPositions: Array<[number, number]> = [];
      let subMultiplier = 0;
      if (targetSymbol !== undefined && targetSymbol !== SCATTER_ID) {
        for (let reel = 0; reel < grid.length; reel++) {
          const row = line[reel];
          const sym = grid[reel][row];
          if (sym === targetSymbol || sym === WILD_ID) {
            subPositions.push([reel, row]);
          } else {
            break;
          }
        }
        subMultiplier = SYMBOL_PAYOUTS[targetSymbol]?.[subPositions.length] ?? 0;
      }

      //pure Wilds or substituted symbol-which pays higher [wild,wild,wild,K,J] here we can take one option 3 wilds payout which is 40 or 4 ks which is 20 ,since 40 is higher we take wild payout .
      const useWild = wildMultiplier >= subMultiplier;
      const bestMultiplier = useWild ? wildMultiplier : subMultiplier;
      const bestPositions = useWild ? wildPositions : subPositions;
      const bestSymbolId = useWild ? WILD_ID : (targetSymbol as number);

      if (bestMultiplier > 0) {
        const payout = Math.round(betPerLine * bestMultiplier * 100) / 100;
        totalWin += payout;
        winningLines.push({
          lineIndex,
          symbolId: bestSymbolId,
          count: bestPositions.length,
          payout,
          positions: bestPositions,
        });
      }
    }

    totalWin = Math.round(totalWin * 100) / 100;
    return { totalWin, winningLines };
  }
}
