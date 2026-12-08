/**
 * ==========================================================================================
 * TIPOS DEL PASE DE BATALLA (Battle Pass)
 * ==========================================================================================
 * Modelo estilo Helldivers 2 (Warbond):
 * - La temporada se divide en PÁGINAS apiladas en vertical (scroll hacia abajo).
 * - Cada página es una cuadrícula de recompensas con COSTE en puntos.
 * - El jugador ELIGE qué desbloquear gastando sus puntos (sin orden fijo).
 * - Para pasar a la página siguiente hay que haber gastado X puntos en la actual.
 * - Sin carril premium: una sola vía gratuita.
 */

/** Rareza visual de la recompensa (define colores de borde e icono). */
export type RewardRarity = 'common' | 'rare' | 'epic' | 'legendary';

/** Tipo de recompensa entregada. */
export type RewardType = 'cosmetic' | 'currency';

/** Recompensa individual de una página. */
export interface BattlePassReward {
  /** Identificador único: `p{pagina}-s{slot}` */
  id: string;
  type: RewardType;
  rarity: RewardRarity;
  /** Nombre del cosmético/objeto (placeholder hasta conectar el backend). */
  name: string;
  /** Coste en puntos para desbloquearla. */
  cost: number;
  /**
   * Cantidad solo aplica para `currency`.
   * El backend la envía explícitamente como `null` en los cosméticos.
   */
  quantity?: number | null;
  /** Categoría del cosmético (Cabello, Accesorio, ...). Solo informativo. */
  kind?: string | null;
}

/** Página del pase: cuadrícula de recompensas + requisito para abrir la siguiente. */
export interface BattlePassPage {
  id: number;
  /** Posición de la página en el pase (1-based). El backend lo envía aparte de `id`. */
  pageNumber?: number;
  title: string;
  subtitle: string;
  /**
   * Puntos que hay que gastar en ESTA página para desbloquear la siguiente.
   * 0 en la última página.
   */
  pointsToUnlockNext: number;
  rewards: BattlePassReward[];
}

/** Metadatos de la temporada actual. */
export interface BattlePassSeason {
  id: string;
  name: string;
  subtitle: string;
  /** ISO date */
  startDate: string;
  /** ISO date — se usa para calcular los días restantes. */
  endDate: string;
  pages: BattlePassPage[];
}

/**
 * Progreso del jugador en una temporada.
 * Contrato de `GET /api/v1/battle-pass/seasons/{code}/progress` (ver docs/API.md §7.3).
 */
export interface BattlePassProgress {
  userId: number;
  seasonId: string;
  /** Saldo disponible. La primera llamada devuelve 100 sin crear registros. */
  points: number;
  /** Códigos de recompensas ya desbloqueadas (`p1-s0`, ...). */
  ownedRewardIds: string[];
  /** Páginas abiertas. **Se calcula** de `spentByPage`, no se almacena. */
  unlockedPageNumbers: number[];
  /** Puntos gastados por página, keyed por número de página (`"1"`, `"2"`, ...). */
  spentByPage: Record<string, number>;
}
