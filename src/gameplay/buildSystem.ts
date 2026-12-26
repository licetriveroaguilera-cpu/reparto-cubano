import { BuildPhase, SaveData } from '../data/defaultPlot';
import { eventBus } from '../core/eventBus';
import { audioEngine } from '../core/audioEngine';
import { saveSystem } from '../core/saveSystem';
import { PlotRendererHandle } from '../world/plotRenderer';

export interface UpgradeResult {
  ok: boolean;
  reason?: 'max_phase' | 'no_money';
  phase?: BuildPhase;
}

export class BuildSystem {
  private readonly plotRenderer: PlotRendererHandle;

  constructor(plotRenderer: PlotRendererHandle) {
    this.plotRenderer = plotRenderer;
  }

  getNextPhase(state: SaveData): BuildPhase | null {
    const nextNum = state.build_plot.current_phase + 1;
    if (nextNum > 3) return null;
    return state.build_plot.phases.find((p) => p.phase === nextNum) ?? null;
  }

  purchaseNextPhase(state: SaveData): UpgradeResult {
    const next = this.getNextPhase(state);
    if (!next) {
      eventBus.emit('toast:show', {
        text: 'Tu solar ya está completo con placa y panel solar.',
        tone: 'info',
      });
      return { ok: false, reason: 'max_phase' };
    }

    if (state.player.money_cup < next.cost) {
      audioEngine.playError();
      eventBus.emit('toast:show', {
        text: `Faltan ${next.cost - state.player.money_cup} CUP para ${next.name}.`,
        tone: 'warn',
      });
      return { ok: false, reason: 'no_money' };
    }

    state.player.money_cup -= next.cost;
    state.build_plot.current_phase = next.phase;
    next.completed = true;

    this.plotRenderer.setPhase(next.phase, true);
    audioEngine.playBuild();
    saveSystem.saveAtomic(state, false);

    eventBus.emit('plot:upgraded', {
      phase: next.phase,
      name: next.name,
      effect: next.effect,
      costCup: next.cost,
    });
    eventBus.emit('toast:show', {
      text: `Fase ${next.phase} lista: ${next.name}`,
      tone: 'success',
    });

    return { ok: true, phase: next };
  }

  syncRenderer(state: SaveData): void {
    this.plotRenderer.setPhase(state.build_plot.current_phase, false);
  }
}
