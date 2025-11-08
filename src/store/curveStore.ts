import { defineStore } from 'pinia';
import type { CurveAdjustmentState, CurvePoint } from '../types/curveType';

export const useCurveStore = defineStore('curve', {
  state: () => ({
    curveAdjustment: {
      redCurve: [
        { input: 0, output: 0 },
        { input: 255, output: 255 }
      ],
      greenCurve: [
        { input: 0, output: 0 },
        { input: 255, output: 255 }
      ],
      blueCurve: [
        { input: 0, output: 0 },
        { input: 255, output: 255 }
      ]
    } as CurveAdjustmentState,
  }),

  actions: {
    updateCurveAdjustment(state: CurveAdjustmentState) {
      this.curveAdjustment = { ...state };
    },

    resetCurveAdjustment() {
      this.curveAdjustment = {
        redCurve: [
          { input: 0, output: 0 },
          { input: 255, output: 255 }
        ],
        greenCurve: [
          { input: 0, output: 0 },
          { input: 255, output: 255 }
        ],
        blueCurve: [
          { input: 0, output: 0 },
          { input: 255, output: 255 }
        ]
      };
    }
  },

  getters: {
    getCurrentCurveState(): CurveAdjustmentState {
      return this.curveAdjustment;
    }
  }
});