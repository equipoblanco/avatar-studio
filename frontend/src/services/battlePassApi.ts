import { BattlePassPage, BattlePassProgress, BattlePassSeason, MysteryBoxConfig, MysteryBoxHistoryEntry, MysteryBoxState } from '../types/battlePass';
import { battlePassStore, mysteryBoxStore, STARTING_POINTS } from './battlePassMock';

/**
 * ==========================================================================================
 * CLIENTE DEL PASE DE BATALLA — backend real con fallback a mock
 * ==========================================================================================
 * Contrato: docs/API.md §7 (backend del equipo, aun sin fusionar en `main`).
 *
 * Estrategia:
 *  1. Al cargar, se comprueba `GET /api/v1/battle-pass/seasons/current`.
 *  2. Si responde → modo `api`: todas las mutaciones van al backend.
 *  3. Si no (404 / red caída) → modo `mock`: se usa el store local, con las
 *     MISMAS reglas de negocio que el backend, para que el cambio sea transparente.
 *
 * La vista de usuario NO hace distinción: siempre llama a estas funciones.
 */

const BASE = '/api/v1/battle-pass';

/** Usuario demo — el backend aún no tiene login (docs/API.md §1.2). */
const USER_ID = 1;

export type DataSource = 'api' | 'mock';

/** Resultado de una operación: progreso actualizado o error de negocio. */
export interface OperationResult {
  progress?: BattlePassProgress;
  /** Mensaje de error (409/422/errores de red) listo para mostrar. */
  error?: string;
}

// ---------------------------------------------------------------------------------------------
// PROGRESO EN MODO MOCK (estado en memoria, se pierde al recargar)
// ---------------------------------------------------------------------------------------------
let mockPoints = STARTING_POINTS;
const mockOwned = new Set<string>();

/** Páginas abiertas: la 1 siempre; la n requiere gastar X en la n-1. */
const computeUnlockedPages = (
  pages: BattlePassPage[],
  spentByPage: Record<string, number>,
): number[] => {
  const unlocked: number[] = [];
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const number = page.pageNumber ?? page.id;
    if (i === 0) {
      unlocked.push(number);
      continue;
    }
    const prev = pages[i - 1];
    const prevNumber = prev.pageNumber ?? prev.id;
    const prevSpent = spentByPage[String(prevNumber)] ?? 0;
    const prevOpen = unlocked.includes(prevNumber);
    if (prevOpen && prevSpent >= prev.pointsToUnlockNext) unlocked.push(number);
  }
  return unlocked;
};

/** Progreso simulado coherente con las recompensas ya poseídas. */
const buildMockProgress = (): BattlePassProgress => {
  const season = battlePassStore.getSeason();
  const spentByPage: Record<string, number> = {};

  for (const page of season.pages) {
    const number = String(page.pageNumber ?? page.id);
    spentByPage[number] = page.rewards.reduce(
      (sum, r) => (mockOwned.has(r.id) ? sum + r.cost : sum),
      0,
    );
  }

  return {
    userId: USER_ID,
    seasonId: season.id,
    points: mockPoints,
    ownedRewardIds: [...mockOwned],
    unlockedPageNumbers: computeUnlockedPages(season.pages, spentByPage),
    spentByPage,
  };
};

// ---------------------------------------------------------------------------------------------
// CAJAS (mystery box) EN MODO MOCK
// ---------------------------------------------------------------------------------------------
/**
 * ¿Está completada una página? Regla única para front y back:
 *  - Páginas 1..n-1 → se han gastado los `pointsToUnlockNext` puntos.
 *  - Última página (`pointsToUnlockNext === 0`) → todas sus recompensas poseídas.
 */
const isPageCompleted = (page: BattlePassPage, progress: BattlePassProgress): boolean => {
  const spent = progress.spentByPage[String(page.pageNumber ?? page.id)] ?? 0;
  if (page.pointsToUnlockNext > 0) return spent >= page.pointsToUnlockNext;
  return (
    page.rewards.length > 0 &&
    page.rewards.every((r) => progress.ownedRewardIds.includes(r.id))
  );
};

/** Estado mock de cajas: ganadas = 2 × páginas completadas, abiertas = histórico. */
const buildMockBoxState = (): MysteryBoxState => {
  const season = battlePassStore.getSeason();
  const progress = buildMockProgress();
  const completed = season.pages.filter((p) => isPageCompleted(p, progress)).length;
  const history = mysteryBoxStore.getHistory();
  return {
    seasonId: season.id,
    boxesEarned: completed * mysteryBoxStore.getConfig().boxesPerPage,
    boxesOpened: history.length,
    history,
  };
};

/** Resultado de operaciones sobre cajas. */
export interface BoxOperationResult {
  state?: MysteryBoxState;
  /** Ítem sorteado (solo en `openBox`). */
  drawn?: MysteryBoxHistoryEntry;
  error?: string;
}

// ---------------------------------------------------------------------------------------------
// DISPONIBILIDAD DEL BACKEND
// ---------------------------------------------------------------------------------------------
let backendAvailable: boolean | null = null;

/** ¿El backend del pase responde? Se resuelve una vez por sesión. */
const isBackendAvailable = async (): Promise<boolean> => {
  if (backendAvailable !== null) return backendAvailable;
  const season = await request<BattlePassSeason>('/seasons/current');
  backendAvailable = season !== null;
  return backendAvailable;
};

/** Petición simple. Devuelve `null` si falla o si el endpoint aún no existe (404). */
async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, init);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Petición que distingue "endpoint no implementado" de "error de negocio". */
async function requestStrict<T>(path: string, init?: RequestInit): Promise<{ data?: T; error?: string }> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, init);
  } catch {
    return { error: 'No se pudo contactar con el servidor.' };
  }

  if (res.status === 404) return { error: 'Recompensa o temporada no encontrada.' };
  if (res.status === 409) return { error: 'Esta recompensa ya estaba desbloqueada.' };

  if (!res.ok) {
    // 422 y demás: intenta leer el mensaje del backend
    try {
      const body = await res.json();
      return { error: body.message || body.error || 'Operación no permitida.' };
    } catch {
      return { error: `El servidor rechazó la operación (${res.status}).` };
    }
  }

  try {
    return { data: (await res.json()) as T };
  } catch {
    return { error: 'Respuesta inválida del servidor.' };
  }
}

const post = (body?: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
});

// ---------------------------------------------------------------------------------------------
// API PÚBLICA
// ---------------------------------------------------------------------------------------------
export const battlePassApi = {
  /** Temporada vigente (o la más reciente). */
  async getSeason(): Promise<{ season: BattlePassSeason; source: DataSource }> {
    if (await isBackendAvailable()) {
      const season = await request<BattlePassSeason>('/seasons/current');
      if (season) return { season, source: 'api' };
      backendAvailable = false; // cambió a mock si el backend se cae
    }
    return { season: battlePassStore.getSeason(), source: 'mock' };
  },

  /** Progreso del jugador en la temporada indicada. */
  async getProgress(seasonId: string): Promise<BattlePassProgress> {
    if (await isBackendAvailable()) {
      const progress = await request<BattlePassProgress>(
        `/seasons/${encodeURIComponent(seasonId)}/progress?userId=${USER_ID}`,
      );
      if (progress) return progress;
    }
    return buildMockProgress();
  },

  /** Desbloquea una recompensa gastando puntos. */
  async unlock(seasonId: string, rewardId: string): Promise<OperationResult> {
    if (await isBackendAvailable()) {
      const res = await requestStrict<BattlePassProgress>(
        `/rewards/${encodeURIComponent(rewardId)}/unlock?userId=${USER_ID}`,
        post(),
      );
      if (res.error) return { error: res.error };
      if (res.data) return { progress: res.data };
    }

    // -------- Fallback mock (mismas reglas que el backend) --------
    const season = battlePassStore.getSeason();
    const page = season.pages.find((p) => p.rewards.some((r) => r.id === rewardId));
    const reward = page?.rewards.find((r) => r.id === rewardId);
    if (!page || !reward) return { error: 'Recompensa no encontrada.' };

    const progress = buildMockProgress();
    if (progress.ownedRewardIds.includes(rewardId)) {
      return { error: 'Esta recompensa ya estaba desbloqueada.' };
    }

    const pageNumber = page.pageNumber ?? page.id;
    if (!progress.unlockedPageNumbers.includes(pageNumber)) {
      return { error: 'Esta página aún está bloqueada.' };
    }
    if (progress.points < reward.cost) {
      return { error: `Saldo insuficiente: necesitas ${reward.cost} puntos.` };
    }

    mockOwned.add(rewardId);
    mockPoints -= reward.cost;
    return { progress: buildMockProgress() };
  },

  /** Añade puntos (demo). El backend acepta 1..1000. */
  async addPoints(seasonId: string, amount: number): Promise<OperationResult> {
    const points = Math.min(1000, Math.max(1, amount));

    if (await isBackendAvailable()) {
      const res = await requestStrict<BattlePassProgress>(
        `/seasons/${encodeURIComponent(seasonId)}/points?userId=${USER_ID}`,
        post({ points }),
      );
      if (res.error) return { error: res.error };
      if (res.data) return { progress: res.data };
    }

    mockPoints += points;
    return { progress: buildMockProgress() };
  },

  /** Reinicia el progreso (demo): vuelve a 100 puntos. */
  async resetProgress(seasonId: string): Promise<OperationResult> {
    if (await isBackendAvailable()) {
      let res: Response | null = null;
      try {
        res = await fetch(
          `${BASE}/seasons/${encodeURIComponent(seasonId)}/progress?userId=${USER_ID}`,
          { method: 'DELETE' },
        );
      } catch {
        return { error: 'No se pudo contactar con el servidor.' };
      }
      if (res.ok) {
        try {
          return { progress: (await res.json()) as BattlePassProgress };
        } catch {
          /* cuerpo vacío: se refresca abajo */
        }
      }
    }

    mockPoints = STARTING_POINTS;
    mockOwned.clear();
    mysteryBoxStore.resetBoxes();
    return { progress: buildMockProgress() };
  },

  /** Fuente de datos en uso — para el indicador de la UI. */
  async getSource(): Promise<DataSource> {
    return (await isBackendAvailable()) ? 'api' : 'mock';
  },

  // ---------------------------------------------------------------------------------------
  // MYSTERY BOX (cajas navideñas) — contrato docs/API.md §7.6
  // ---------------------------------------------------------------------------------------

  /** Estado de las cajas del jugador: ganadas, abiertas e histórico. */
  async getMysteryBoxState(seasonId: string): Promise<MysteryBoxState> {
    if (await isBackendAvailable()) {
      const state = await request<MysteryBoxState>(
        `/seasons/${encodeURIComponent(seasonId)}/boxes?userId=${USER_ID}`,
      );
      if (state) return state;
    }
    return buildMockBoxState();
  },

  /** Configuración de las cajas: nº por página y pool con % de aparición. */
  async getMysteryBoxConfig(seasonId: string): Promise<MysteryBoxConfig> {
    if (await isBackendAvailable()) {
      const cfg = await request<MysteryBoxConfig>(
        `/seasons/${encodeURIComponent(seasonId)}/boxes/config`,
      );
      if (cfg) return cfg;
    }
    return mysteryBoxStore.getConfig();
  },

  /** Abre una caja: consume 1 del saldo y sortea un ítem del pool. */
  async openMysteryBox(seasonId: string): Promise<BoxOperationResult> {
    if (await isBackendAvailable()) {
      const res = await requestStrict<MysteryBoxState & { drawn?: MysteryBoxHistoryEntry }>(
        `/seasons/${encodeURIComponent(seasonId)}/boxes/open?userId=${USER_ID}`,
        post(),
      );
      if (res.error) return { error: res.error };
      if (res.data) return { state: res.data, drawn: res.data.drawn };
    }

    // -------- Fallback mock (mismas reglas que el backend) --------
    const state = buildMockBoxState();
    if (state.boxesOpened >= state.boxesEarned) {
      return { error: 'No te quedan cajas por abrir. Completa más páginas del pase.' };
    }
    const drawn = mysteryBoxStore.openBox();
    return { state: buildMockBoxState(), drawn };
  },

  /** Regala una repetida del histórico a otro usuario. */
  async giftMysteryBoxItem(seasonId: string, historyId: string, toUserId: number): Promise<BoxOperationResult> {
    if (!Number.isInteger(toUserId) || toUserId <= 0) {
      return { error: 'Indica un usuario válido.' };
    }

    if (await isBackendAvailable()) {
      const res = await requestStrict<MysteryBoxState>(
        `/seasons/${encodeURIComponent(seasonId)}/boxes/gift?userId=${USER_ID}`,
        post({ historyId, toUserId }),
      );
      if (res.error) return { error: res.error };
      if (res.data) return { state: res.data };
    }

    // -------- Fallback mock --------
    if (!mysteryBoxStore.giftBox(historyId, toUserId)) {
      return { error: 'Esta repetida no está disponible para regalar.' };
    }
    return { state: buildMockBoxState() };
  },
};
