import type { SchoolGrade } from '../ui/IdentityModal';

export const XP_PER_LEVEL = 150;

/** XP total = turnos trabajados + habilidades ya ganadas (las partidas viejas conservan su avance) */
export function getTotalXp(careerXp: number, skills: Record<string, number>): number {
  return careerXp + Object.values(skills).reduce((sum, xp) => sum + xp, 0);
}

export function getPlayerLevel(totalXp: number): number {
  return 1 + Math.floor(totalXp / XP_PER_LEVEL);
}

const GRADE_RANK: Record<SchoolGrade, number> = { noveno: 0, doce: 1, tecnico: 2, universitario: 2 };

// Un trabajo se abre por estudios O por nivel
const JOB_RULES: Record<string, { rank?: number; level: number; study?: string }> = {
  barrendero: { rank: 0, level: 1 },
  cartero: { rank: 0, level: 1 },
  sereno: { level: 2 },
  cajero_estatal: { rank: 1, level: 3, study: '12 grado' },
  electrico: { rank: 2, level: 5, study: 'técnico medio' },
};

/** null si puede hacerlo; si no, el requisito que le falta */
export function jobRequirement(jobId: string, grade: SchoolGrade | undefined, level: number): string | null {
  const rule = JOB_RULES[jobId];
  if (!rule || level >= rule.level) return null;
  if (rule.rank !== undefined && GRADE_RANK[grade ?? 'noveno'] >= rule.rank) return null;
  return rule.study ? `Requiere ${rule.study} o nivel ${rule.level}` : `Requiere nivel ${rule.level}`;
}

// Economía: los sueldos estatales cambian según la provincia
const WAGE_MULT: Record<string, number> = { la_habana: 1.25, santiago_de_cuba: 1.1, pinar_del_rio: 0.85, matanzas: 1.15, villa_clara: 1, cienfuegos: 1.05, sancti_spiritus: 0.95, ciego_de_avila: 1, camaguey: 1, las_tunas: 0.9, artemisa: 1, mayabeque: 0.95, isla_juventud: 0.9, holguin: 1.05, granma: 0.9, guantanamo: 0.85 };

export function jobPay(basePay: number, provinceId: string): number {
  return Math.round(basePay * (WAGE_MULT[provinceId] ?? 1));
}
