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
  /**
   * Imagen de vista previa del objeto (PNG del catálogo o URL externa).
   * Si es `null`/`undefined`, la UI muestra el icono genérico de tipo.
   * La elige el admin desde el panel del pase de batalla.
   */
  imageUrl?: string | null;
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

/**
 * ==========================================================================================
 * MYSTERY BOX NAVIDEÑA (caja misteriosa por página completada)
 * ==========================================================================================
 * Reglas (fase front, contrato listo para REST):
 * - Cada página COMPLETADA otorga `boxesPerPage` cajitas (2 de momento).
 * - Las cajas se consumen al abrirlas y quedan en el histórico.
 * - Al abrir se sortea un ítem del pool por peso (% de aparición).
 * - Si el ítem ya se poseía → repetida, y las repetidas se pueden REGALAR
 *   a otros usuarios.
 */

/** Ítem del pool de la mystery box. */
export interface MysteryBoxItem {
  id: string;
  name: string;
  /** Categoría del cosmético (Accesorio, Ropa superior, ...). */
  kind: string;
  rarity: RewardRarity;
  /** Peso relativo en el pool (la suma de todos = 100 → el peso es ya el %). */
  weight: number;
  /** PNG de vista previa; si es null la UI muestra un icono genérico. */
  imageUrl?: string | null;
}

/** Configuración de las cajas de una temporada. */
export interface MysteryBoxConfig {
  seasonId: string;
  /** Cajas otorgadas por cada página completada. */
  boxesPerPage: number;
  /** Pool sorteaable (lo define el backend; mock trae uno navideño de ejemplo). */
  pool: MysteryBoxItem[];
}

/** Entrada del histórico de aperturas. */
export interface MysteryBoxHistoryEntry {
  /** Código único de la apertura (`box-3`). */
  id: string;
  itemId: string;
  itemName: string;
  rarity: RewardRarity;
  /** true → ya se poseía: es una repetida y está disponible para regalar. */
  duplicate: boolean;
  /** Usuario al que se regaló la repetida; null = aún disponible. */
  giftedTo?: number | null;
  /** ISO date */
  openedAt: string;
}

/** Estado de las cajas del jugador en una temporada. */
export interface MysteryBoxState {
  seasonId: string;
  /** Cajas ganadas (2 × páginas completadas). */
  boxesEarned: number;
  /** Cajas ya abiertas. Restantes = earned − opened. */
  boxesOpened: number;
  /** Histórico, más reciente primero. */
  history: MysteryBoxHistoryEntry[];
}

/** Respuesta de `POST .../boxes/open`. */
export interface MysteryBoxOpenResponse {
  state: MysteryBoxState;
  /** Ítem sorteado en esta apertura (con `duplicate`). */
  drawn: MysteryBoxHistoryEntry;
}
