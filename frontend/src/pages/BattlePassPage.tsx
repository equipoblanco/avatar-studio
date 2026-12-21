import React, { useEffect, useRef, useState } from 'react';
import {
  BattlePassPage as PageModel,
  BattlePassProgress,
  BattlePassReward,
  BattlePassSeason,
  MysteryBoxConfig,
  MysteryBoxHistoryEntry,
  MysteryBoxState,
  RewardRarity,
} from '../types/battlePass';
import { battlePassApi, DataSource } from '../services/battlePassApi';

/**
 * ==========================================================================================
 * PASE DE BATALLA — estilo Helldivers 2 (Warbond) · estética gamesUDONE
 * ==========================================================================================
 * - Páginas apiladas en VERTICAL (scroll hacia abajo), sin riel horizontal.
 * - El jugador ELIGE qué desbloquear gastando puntos en una cuadrícula de items.
 * - Para abrir la siguiente página hay que gastar X puntos en la anterior.
 * - Solo vía gratis (sin premium).
 *
 * Datos: backend `/api/v1/battle-pass` si responde; si no, fallback a mock
 * (ver `services/battlePassApi.ts`). La UI no distingue entre ambos modos.
 *
 * Estilo: tokens CSS de gamesUDONE (`src/styles/platform.css`) — sin colores
 * hardcodeados, paneles y botones con las clases táctiles de la plataforma.
 */

// ---------------------------------------------------------------------------------------------
// ESTILOS DE RAREZA (siempre sobre variables de la plataforma)
// ---------------------------------------------------------------------------------------------
const RARITY_STYLES: Record<RewardRarity, { border: string; icon: string; label: string; chip: string }> = {
  common: {
    border: 'border-[var(--text-dim)]',
    icon: 'text-[var(--text-dim)]',
    label: 'text-[var(--text-dim)]',
    chip: 'bg-[var(--panel-inset-bg)]',
  },
  rare: {
    border: 'border-[var(--accent-emerald)]',
    icon: 'text-[var(--accent-emerald)]',
    label: 'text-[var(--accent-emerald)]',
    chip: 'bg-[var(--panel-inset-bg)]',
  },
  epic: {
    border: 'border-[var(--primary-top)]',
    icon: 'text-[var(--primary-top)]',
    label: 'text-[var(--primary-top)]',
    chip: 'bg-[var(--panel-inset-bg)]',
  },
  legendary: {
    border: 'border-[var(--accent-gold)]',
    icon: 'text-[var(--accent-gold)]',
    label: 'text-[var(--accent-gold)]',
    chip: 'bg-[var(--panel-inset-bg)]',
  },
};

const RARITY_LABELS: Record<RewardRarity, string> = {
  common: 'Común',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Legendario',
};

// ---------------------------------------------------------------------------------------------
// ICONOS SVG (línea, mismo estilo que el resto de la app)
// ---------------------------------------------------------------------------------------------
const IconShirt = () => (
  <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 4 12 6l3-2 5 3-1.5 4L16 9.5V20H8V9.5L6.5 11 5 7z" />
  </svg>
);
const IconCoin = () => (
  <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="8" />
    <path d="M12 7.5v9M14.8 9.8c-.5-.8-1.5-1.2-2.8-1.2-1.6 0-2.7.8-2.7 2s1 1.7 2.7 2.1c1.7.4 2.8.9 2.8 2.1s-1.2 2-2.8 2c-1.3 0-2.4-.4-2.9-1.3" />
  </svg>
);
const IconLock = ({ className = 'w-6 h-6' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
    <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
  </svg>
);
const IconCheck = () => (
  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5 10 17.5 19 7" />
  </svg>
);

const rewardIcon = (type: BattlePassReward['type']) =>
  type === 'currency' ? <IconCoin /> : <IconShirt />;

/**
 * Vista previa de la recompensa: muestra el PNG elegido por el admin.
 * Si no hay imagen (o el PNG falla / no carga), cae al icono genérico de tipo.
 */
const RewardPreview: React.FC<{ reward: BattlePassReward }> = ({ reward }) => {
  const [failed, setFailed] = useState(false);

  if (reward.imageUrl && !failed) {
    return (
      <img
        src={reward.imageUrl}
        alt={reward.name}
        loading="lazy"
        onError={() => setFailed(true)}
        className="max-w-full max-h-full object-contain"
      />
    );
  }
  return <>{rewardIcon(reward.type)}</>;
};

// ---------------------------------------------------------------------------------------------
// TARJETA DE RECOMPENSA
// ---------------------------------------------------------------------------------------------
const RewardCard: React.FC<{
  reward: BattlePassReward;
  owned: boolean;
  canAfford: boolean;
  pageLocked: boolean;
  onUnlock: () => void;
}> = ({ reward, owned, canAfford, pageLocked, onUnlock }) => {
  const rarity = RARITY_STYLES[reward.rarity];

  const border = owned
    ? 'border-[var(--accent-emerald)] bg-[var(--panel-card-bg)]'
    : `${rarity.border} bg-[var(--panel-card-bg)]`;

  return (
    <div
      className={`relative rounded-[14px_3px_14px_3px] border-[3px] ${border} p-3 flex flex-col items-center text-center min-h-[178px] transition-all`}
      title={`${reward.name} — ${RARITY_LABELS[reward.rarity]} — ${reward.cost} puntos`}
    >
      {/* Check de obtenida */}
      {owned && (
        <span className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-[var(--accent-emerald)] text-[var(--panel-base)] border-[3px] border-[var(--bg-grad-bot)] flex items-center justify-center">
          <IconCheck />
        </span>
      )}

      {/* Vista previa (PNG elegido en admin) o icono genérico */}
      <div
        className={`w-14 h-14 rounded-[10px_2px_10px_2px] flex items-center justify-center overflow-hidden shrink-0 ${
          owned ? 'text-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)]' : `${rarity.chip} ${rarity.icon}`
        }`}
      >
        <RewardPreview reward={reward} />
      </div>

      {/* Nombre */}
      <span className="mt-2 text-[11px] font-bold leading-tight text-[var(--text-main)] line-clamp-2 break-words">
        {reward.name}
      </span>

      {/* Rareza / tipo */}
      <span className={`text-[8px] font-black uppercase tracking-wide ${owned ? 'text-[var(--accent-emerald)]' : rarity.label}`}>
        {RARITY_LABELS[reward.rarity]}
        {reward.type === 'currency' && reward.quantity ? ` · ×${reward.quantity}` : ''}
      </span>
      {reward.kind && (
        <span className="text-[8px] text-[var(--text-dim)] mt-0.5">{reward.kind}</span>
      )}

      {/* Acción */}
      <div className="mt-auto pt-2 w-full">
        {owned ? (
          <div className="w-full bg-[var(--panel-inset-bg)] border border-[var(--accent-emerald)] text-[var(--accent-emerald)] text-[10px] font-black py-1.5 rounded-[10px_2px_10px_2px] text-center">
            OBTENIDO
          </div>
        ) : (
          <button
            onClick={onUnlock}
            disabled={!canAfford || pageLocked}
            className={`w-full text-[10px] font-black py-1.5 border-[3px] transition-all rounded-[14px_3px_14px_3px]
              ${canAfford && !pageLocked
                ? 'tactile-btn-purple'
                : 'bg-[var(--panel-inset-bg)] border-[var(--panel-border-soft)] text-[var(--text-dim)] cursor-not-allowed'
              }`}
            title={canAfford ? `Desbloquear por ${reward.cost} puntos` : `Te faltan ${reward.cost} puntos`}
          >
            {reward.cost} PTS
          </button>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------
// MYSTERY BOX NAVIDEÑA — componentes
// ---------------------------------------------------------------------------------------------

/** Emoji de fallback por rareza cuando el ítem no tiene PNG. */
const BOX_ITEM_EMOJI: Record<RewardRarity, string> = {
  common: '🧦',
  rare: '⛄',
  epic: '🎅',
  legendary: '✨',
};

/** Caja de regalo navideña (SVG con tokens de la plataforma — sin hex). */
const BoxArt = ({ className = 'w-16 h-16' }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    {/* Cuerpo */}
    <rect x="9" y="28" width="46" height="28" rx="4" className="fill-[var(--accent-crimson)] stroke-[var(--primary-shadow)]" strokeWidth="3" />
    {/* Tapa */}
    <rect x="6" y="19" width="52" height="13" rx="4" className="fill-[var(--accent-crimson)] stroke-[var(--primary-shadow)]" strokeWidth="3" />
    {/* Cinta vertical */}
    <rect x="28" y="19" width="8" height="37" className="fill-[var(--accent-gold)]" />
    {/* Lazo */}
    <path d="M32 19c-3-9-14-11-15-4-.8 5 6 7 15 4z" className="fill-[var(--accent-gold)] stroke-[var(--primary-shadow)]" strokeWidth="2.5" />
    <path d="M32 19c3-9 14-11 15-4 .8 5-6 7-15 4z" className="fill-[var(--accent-gold)] stroke-[var(--primary-shadow)]" strokeWidth="2.5" />
    {/* Copos de nieve */}
    <circle cx="17" cy="40" r="2.5" className="fill-[var(--panel-elevated)]" />
    <circle cx="46" cy="46" r="2" className="fill-[var(--panel-elevated)]" />
    <circle cx="41" cy="37" r="1.5" className="fill-[var(--accent-emerald)]" />
  </svg>
);

/**
 * Formulario de regalo de una repetida: pide el ID del usuario de destino.
 * Devuelve `null` si regaló bien o el mensaje de error.
 */
const GiftForm: React.FC<{ onSubmit: (toUser: number) => Promise<string | null> }> = ({ onSubmit }) => {
  const [toUser, setToUser] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const n = Number(toUser);
    if (!Number.isInteger(n) || n <= 0) {
      setMsg({ ok: false, text: 'Indica un ID de usuario válido.' });
      return;
    }
    setBusy(true);
    const err = await onSubmit(n);
    setBusy(false);
    if (err) setMsg({ ok: false, text: err });
    else {
      setMsg({ ok: true, text: `¡Regalada al usuario #${n}!` });
      setToUser('');
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap justify-center">
      <input
        type="number"
        min={1}
        value={toUser}
        onChange={(e) => {
          setToUser(e.target.value);
          setMsg(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') void submit();
        }}
        placeholder="ID usuario (ej. 2)"
        className="w-32 bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[10px_2px_10px_2px] px-3 py-1.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary-border)] placeholder:text-[var(--text-dim)]"
      />
      <button
        onClick={() => void submit()}
        disabled={busy}
        className="tactile-btn-purple text-[11px] px-3 py-1.5 disabled:opacity-50"
      >
        {busy ? '…' : '🎁 REGALAR'}
      </button>
      {msg && (
        <span className={`text-[11px] font-bold ${msg.ok ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-crimson)]'}`}>
          {msg.text}
        </span>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------
// PÁGINA DEL PASE DE BATALLA
// ---------------------------------------------------------------------------------------------
export const BattlePassPage: React.FC = () => {
  const [season, setSeason] = useState<BattlePassSeason | null>(null);
  const [progress, setProgress] = useState<BattlePassProgress | null>(null);
  const [source, setSource] = useState<DataSource>('mock');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  // Mystery box navideña
  const [boxState, setBoxState] = useState<MysteryBoxState | null>(null);
  const [boxConfig, setBoxConfig] = useState<MysteryBoxConfig | null>(null);
  const [isBoxModalOpen, setIsBoxModalOpen] = useState(false);
  const [boxOpening, setBoxOpening] = useState(false);
  const [drawnItem, setDrawnItem] = useState<MysteryBoxHistoryEntry | null>(null);
  const [showBoxHistory, setShowBoxHistory] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);

  // Carga inicial: temporada + progreso (backend o mock, según disponibilidad)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { season: loaded, source: src } = await battlePassApi.getSeason();
      if (cancelled) return;
      setSeason(loaded);
      setSource(src);
      const p = await battlePassApi.getProgress(loaded.id);
      if (!cancelled) setProgress(p);
      const [boxes, cfg] = await Promise.all([
        battlePassApi.getMysteryBoxState(loaded.id),
        battlePassApi.getMysteryBoxConfig(loaded.id),
      ]);
      if (!cancelled) {
        setBoxState(boxes);
        setBoxConfig(cfg);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!season || !progress) {
    return (
      <div className="platform-skin h-full flex items-center justify-center bg-[var(--bg-grad-bot)] text-[var(--text-main)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-[3px] border-[var(--primary-top)] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-[var(--text-soft)]">Cargando pase de batalla…</span>
        </div>
      </div>
    );
  }

  const pages = season.pages;
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(season.endDate).getTime() - Date.now()) / 86_400_000),
  );

  /** Puntos gastados en una página concreta (según el progreso del servidor). */
  const spentOn = (page: PageModel): number =>
    progress.spentByPage[String(page.pageNumber ?? page.id)] ?? 0;

  /** ¿La página está abierta? El backend la calcula; en mock se deriva igual. */
  const isUnlocked = (idx: number): boolean => {
    const page = pages[idx];
    return progress.unlockedPageNumbers.includes(page.pageNumber ?? page.id);
  };

  /** Desbloquea una recompensa gastando puntos. */
  const unlock = async (reward: BattlePassReward) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await battlePassApi.unlock(season.id, reward.id);
    if (res.error) setError(res.error);
    else if (res.progress) {
      setProgress(res.progress);
      // Completar páginas otorga cajitas → refresca el estado de la caja
      setBoxState(await battlePassApi.getMysteryBoxState(season.id));
    }
    setBusy(false);
  };

  /** Reinicia la demo. */
  const reset = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await battlePassApi.resetProgress(season.id);
    if (res.error) setError(res.error);
    else if (res.progress) {
      setProgress(res.progress);
      setBoxState(await battlePassApi.getMysteryBoxState(season.id));
      setDrawnItem(null);
      setShowBoxHistory(false);
    }
    setBusy(false);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** Añade puntos (demo). */
  const gainPoints = async (amount: number) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await battlePassApi.addPoints(season.id, amount);
    if (res.error) setError(res.error);
    else if (res.progress) setProgress(res.progress);
    setBusy(false);
  };

  /** Scroll suave a una página (scrollIntoView está prohibido por el skill). */
  const goToPage = (idx: number) => {
    const el = sectionRefs.current[idx];
    const container = scrollRef.current;
    if (!el || !container) return;
    container.scrollTo({ top: el.offsetTop - 8, behavior: 'smooth' });
  };

  /**
   * ¿Está completada la página? Misma regla que el backend (docs/API.md §7.6):
   * páginas 1..n-1 → gastados los `pointsToUnlockNext`; última → todas las
   * recompensas poseídas. Al completarla se ganan `boxesPerPage` cajitas.
   */
  const isPageCompleted = (page: PageModel): boolean => {
    const spent = spentOn(page);
    if (page.pointsToUnlockNext > 0) return spent >= page.pointsToUnlockNext;
    return (
      page.rewards.length > 0 &&
      page.rewards.every((r) => progress.ownedRewardIds.includes(r.id))
    );
  };

  /** Cajas disponibles (ganadas − abiertas). */
  const boxesRemaining = boxState
    ? Math.max(0, boxState.boxesEarned - boxState.boxesOpened)
    : 0;

  /** Abre una caja con animación (shake → revelado). */
  const openBox = async () => {
    if (busy || boxesRemaining <= 0) return;
    setBusy(true);
    setError(null);
    setBoxOpening(true);
    const res = await battlePassApi.openMysteryBox(season.id);
    // Breve espera para que se vea la animación de apertura
    await new Promise((r) => setTimeout(r, 900));
    if (res.error || !res.drawn) {
      setError(res.error ?? 'No se pudo abrir la caja.');
      setBoxOpening(false);
      setBusy(false);
      return;
    }
    setDrawnItem(res.drawn);
    if (res.state) setBoxState(res.state);
    setBoxOpening(false);
    setBusy(false);
    setIsBoxModalOpen(true);
  };

  /** Regala la repetida mostrada a otro usuario. */
  const giftDrawnItem = async (toUser: number): Promise<string | null> => {
    if (!drawnItem) return 'No hay ninguna caja abierta.';
    const res = await battlePassApi.giftMysteryBoxItem(season.id, drawnItem.id, toUser);
    if (res.error) return res.error;
    if (res.state) setBoxState(res.state);
    return null;
  };

  const totalSpent = pages.reduce((sum, p) => sum + spentOn(p), 0);

  return (
    <div className="platform-skin h-full flex flex-col overflow-hidden bg-[var(--bg-grad-bot)] text-[var(--text-main)]">
      {/* ------------------------------------------------------------------ HEADER FIJO */}
      <div className="shrink-0 bg-[var(--panel-base)] border-b-[3px] border-[var(--panel-border-outer)] px-6 py-4 space-y-3">
        {/* Fila 1: identidad + puntos + acciones */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[14px_3px_14px_3px] bg-[var(--accent-gold)] border-[3px] border-[var(--primary-shadow)] flex items-center justify-center shadow-[var(--bevel-btn-primary)]">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-[var(--bg-grad-bot)]" fill="currentColor">
                <path d="M12 3l2.6 5.6 6 .7-4.4 4.1 1.2 6L12 16.5 6.6 19.4l1.2-6L3.4 9.3l6-.7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg leading-tight">{season.name}</h1>
              <p className="text-xs text-[var(--text-soft)]">{season.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Cuenta regresiva */}
            <span className="text-[11px] font-bold text-[var(--text-soft)] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] px-3 py-1.5 rounded-[10px_2px_10px_2px]">
              ⏳ {daysLeft} días restantes
            </span>

            {/* Origen de los datos */}
            <span
              title={
                source === 'api'
                  ? 'Progreso leído y guardado en el backend'
                  : 'Backend del pase no disponible: usando datos locales de demostración'
              }
              className={`text-[11px] font-bold px-3 py-1.5 rounded-[10px_2px_10px_2px] border ${
                source === 'api'
                  ? 'bg-[var(--panel-inset-bg)] text-[var(--accent-emerald)] border-[var(--accent-emerald)]'
                  : 'bg-[var(--panel-inset-bg)] text-[var(--text-soft)] border-[var(--panel-border-soft)]'
              }`}
            >
              {source === 'api' ? '● Backend en vivo' : '○ Modo demo (mock)'}
            </span>

            {/* Gastado */}
            <span className="text-[11px] font-bold text-[var(--text-soft)] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] px-3 py-1.5 rounded-[10px_2px_10px_2px] tabular-nums">
              Gastado: {totalSpent} pts
            </span>

            {/* Saldo de puntos */}
            <span className="flex items-center gap-2 bg-[var(--panel-inset-bg)] text-[var(--accent-gold)] text-sm font-black px-4 py-1.5 rounded-[14px_3px_14px_3px] border-[3px] border-[var(--accent-gold)] shadow-[var(--bevel-inset)] tabular-nums">
              <span className="w-4 h-4 rounded-full bg-[var(--accent-gold)] text-[var(--bg-grad-bot)] flex items-center justify-center text-[9px] font-black">
                P
              </span>
              {progress.points} PTS
            </span>

            {/* Cajas navideñas disponibles */}
            <span
              title={`${boxState?.boxesOpened ?? 0} cajas abiertas · se ganan ${boxConfig?.boxesPerPage ?? 2} por página completada`}
              className={`flex items-center gap-1.5 text-sm font-black px-3 py-1.5 rounded-[14px_3px_14px_3px] border-[3px] tabular-nums ${
                boxesRemaining > 0
                  ? 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] border-[var(--accent-crimson)] shadow-[var(--bevel-inset)]'
                  : 'bg-[var(--panel-inset-bg)] text-[var(--text-dim)] border-[var(--panel-border-soft)]'
              }`}
            >
              🎁 {boxesRemaining}
            </span>

            {/* Ganar puntos (demo) */}
            <button
              onClick={() => gainPoints(50)}
              disabled={busy}
              className="text-[11px] font-black text-[var(--bg-grad-bot)] bg-[var(--accent-gold)] border-[3px] border-[var(--primary-shadow)] px-3 py-1.5 rounded-[14px_3px_14px_3px] shadow-[var(--bevel-btn-primary)] hover:brightness-105 transition-all tabular-nums disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
              title="Simula 50 puntos de demostración"
            >
              +50 PTS (demo)
            </button>

            {/* Reiniciar demo */}
            <button
              onClick={reset}
              disabled={busy}
              className="tactile-btn-dark text-[11px] px-3 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
            >
              Reiniciar
            </button>
          </div>
        </div>

        {/* Error de la última operación */}
        {error && (
          <div className="flex items-center justify-between gap-3 bg-[var(--accent-crimson-soft)] border-[3px] border-[var(--accent-crimson)] text-[var(--accent-crimson)] text-[11px] font-bold px-3 py-2 rounded-[14px_3px_14px_3px]">
            <span>⚠ {error}</span>
            <button
              onClick={() => setError(null)}
              className="text-[var(--accent-crimson)] hover:brightness-125 font-black"
              title="Cerrar"
            >
              ✕
            </button>
          </div>
        )}

        {/* Fila 2: navegación entre páginas (scroll vertical) */}
        <div className="flex items-center gap-2 flex-wrap">
          {pages.map((page, i) => {
            const unlocked = isUnlocked(i);
            return (
              <button
                key={page.id}
                onClick={() => unlocked && goToPage(i)}
                disabled={!unlocked}
                className={`flex items-center gap-1.5 text-[11px] font-black px-3 py-1.5 rounded-[14px_3px_14px_3px] border-[3px] transition-all ${
                  unlocked
                    ? 'bg-[var(--panel-card-bg)] border-[var(--panel-border-outer)] text-[var(--text-main)] hover:brightness-125'
                    : 'bg-[var(--panel-inset-bg)] border-[var(--panel-border-faint)] text-[var(--text-dim)] cursor-not-allowed'
                }`}
                title={unlocked ? `Ir a la página ${i + 1}` : 'Página bloqueada'}
              >
                {!unlocked && <IconLock className="w-3 h-3" />}
                Pág. {i + 1} · {page.title}
              </button>
            );
          })}

          <span className="text-[10px] text-[var(--text-dim)] ml-auto">
            Gasta puntos en lo que quieras · la siguiente página se abre al gastar {pages[0].pointsToUnlockNext} pts en la anterior
          </span>
        </div>
      </div>

      {/* ------------------------------------------------------------------ PÁGINAS EN VERTICAL */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-6 py-5 bg-[var(--bg-grad-mid)]">
        <div className="space-y-8 max-w-6xl mx-auto">
          {/* ---------------------------------------------------- CAJA NAVIDEÑA */}
          <section className="tactile-panel relative overflow-hidden">
            {/* Telón navideño (decorativo, sin hex: tokens de la plataforma) */}
            <div
              className="absolute inset-0 opacity-60 pointer-events-none"
              style={{
                background:
                  'repeating-linear-gradient(135deg, var(--accent-crimson-soft) 0 18px, transparent 18px 36px)',
              }}
            />

            <div className="relative flex flex-wrap items-center gap-5 p-4">
              {/* Caja con animación de balanceo */}
              <div className={`shrink-0 ${boxesRemaining > 0 ? 'bp-box-idle' : 'opacity-50'}`}>
                <BoxArt className="w-20 h-20 drop-shadow-[0_4px_0_var(--primary-shadow)]" />
              </div>

              <div className="flex-1 min-w-[220px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base">Caja Navideña 🎁</h2>
                  <span className="text-[10px] font-black text-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] border border-[var(--accent-crimson)] px-2 py-0.5 rounded-[10px_2px_10px_2px] uppercase tracking-wide">
                    Temporada especial
                  </span>
                </div>
                <p className="text-xs text-[var(--text-soft)] mt-0.5">
                  Gana <b className="text-[var(--accent-gold)]">{boxConfig?.boxesPerPage ?? 2} cajitas</b> por cada página
                  completada del pase. Ábrelas para conseguir prendas navideñas — si te sale una repetida, puedes
                  regalarla a otro jugador.
                </p>

                {/* Contadores */}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-[11px] font-black text-[var(--text-main)] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] px-2.5 py-1 rounded-[10px_2px_10px_2px] tabular-nums">
                    Disponibles: <b className="text-[var(--accent-crimson)]">{boxesRemaining}</b> / {boxState?.boxesEarned ?? 0}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--text-soft)] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] px-2.5 py-1 rounded-[10px_2px_10px_2px] tabular-nums">
                    Abiertas: {boxState?.boxesOpened ?? 0}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--text-dim)]">
                    {pages.filter(isPageCompleted).length}/{pages.length} páginas completadas
                  </span>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex flex-col items-stretch gap-2 shrink-0">
                <button
                  onClick={() => void openBox()}
                  disabled={busy || boxesRemaining <= 0}
                  className={`text-xs font-black px-5 py-2.5 border-[3px] rounded-[14px_3px_14px_3px] transition-all ${
                    boxesRemaining > 0 && !busy
                      ? 'tactile-btn-purple'
                      : 'bg-[var(--panel-inset-bg)] border-[var(--panel-border-soft)] text-[var(--text-dim)] cursor-not-allowed'
                  }`}
                  title={boxesRemaining > 0 ? 'Abrir una caja navideña' : 'Completa más páginas del pase para ganar cajas'}
                >
                  {busy && boxesRemaining > 0 ? 'Abriendo…' : `🎁 ABRIR CAJA (${boxesRemaining})`}
                </button>
                <button
                  onClick={() => setShowBoxHistory((v) => !v)}
                  className="tactile-btn-dark text-[11px] px-4 py-2"
                >
                  {showBoxHistory ? '▲ Ocultar histórico' : `▼ Histórico (${boxState?.boxesOpened ?? 0})`}
                </button>
              </div>
            </div>

            {/* ---------------------------------------------------- HISTÓRICO */}
            {showBoxHistory && (
              <div className="relative border-t-[3px] border-[var(--panel-border-faint)] px-4 py-3 space-y-2">
                {(!boxState || boxState.history.length === 0) && (
                  <p className="text-xs text-[var(--text-dim)] text-center py-2">
                    Aún no has abierto ninguna caja. ¡Completa una página del pase y ábrela!
                  </p>
                )}
                {boxState?.history.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-3 bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] px-3 py-2 rounded-[10px_2px_10px_2px]"
                  >
                    <span className="text-lg shrink-0">{BOX_ITEM_EMOJI[entry.rarity]}</span>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-black text-[var(--text-main)]">{entry.itemName}</span>
                      <span className={`ml-2 text-[10px] font-black ${RARITY_STYLES[entry.rarity].label}`}>
                        {RARITY_LABELS[entry.rarity]}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-[10px_2px_10px_2px] border ${
                        entry.duplicate && !entry.giftedTo
                          ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                          : entry.giftedTo != null
                          ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
                          : 'bg-[var(--panel-card-bg)] border-[var(--panel-border-soft)] text-[var(--text-soft)]'
                      }`}
                    >
                      {entry.giftedTo != null
                        ? `Regalada a #${entry.giftedTo}`
                        : entry.duplicate
                        ? 'Repetida · disponible para regalar'
                        : '¡Nueva!'}
                    </span>
                    <span className="text-[10px] text-[var(--text-dim)] tabular-nums shrink-0">
                      {new Date(entry.openedAt).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {pages.map((page, pageIdx) => {
            const unlocked = isUnlocked(pageIdx);
            const spent = spentOn(page);
            const isLast = pageIdx === pages.length - 1;
            const prev = pageIdx > 0 ? pages[pageIdx - 1] : null;
            const prevSpent = prev ? spentOn(prev) : 0;
            const progressPct = page.pointsToUnlockNext > 0
              ? Math.min(100, Math.round((spent / page.pointsToUnlockNext) * 100))
              : 100;

            return (
              <section
                key={page.id}
                ref={(el) => {
                  sectionRefs.current[pageIdx] = el;
                }}
              >
                {/* Cabecera de página */}
                <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-[14px_3px_14px_3px] bg-[var(--panel-card-bg)] border-[3px] border-[var(--primary-border)] text-lg flex items-center justify-center shadow-[var(--bevel-inset)] shrink-0">
                      {pageIdx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base leading-tight">
                          Página {pageIdx + 1} · {page.title}
                        </h2>
                        {/* Estado de la caja de esta página */}
                        {isPageCompleted(page) ? (
                          <span
                            className="text-[10px] font-black text-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] border border-[var(--accent-emerald)] px-2 py-0.5 rounded-[10px_2px_10px_2px] tabular-nums"
                            title={`Página completada: +${boxConfig?.boxesPerPage ?? 2} cajitas navideñas desbloqueadas`}
                          >
                            🎁 +{boxConfig?.boxesPerPage ?? 2} cajitas
                          </span>
                        ) : unlocked ? (
                          <span
                            className="text-[10px] font-black text-[var(--text-dim)] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] px-2 py-0.5 rounded-[10px_2px_10px_2px] tabular-nums"
                            title={`Completa esta página (gasta ${page.pointsToUnlockNext} pts) para ganar ${boxConfig?.boxesPerPage ?? 2} cajitas`}
                          >
                            🎁 +{boxConfig?.boxesPerPage ?? 2} al completar
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-[var(--text-soft)]">{page.subtitle}</p>
                    </div>
                  </div>

                  {/* Requisito de la siguiente página / estado */}
                  {isLast ? (
                    <span className="text-[11px] font-black text-[var(--accent-gold)] bg-[var(--panel-inset-bg)] border border-[var(--accent-gold)] px-3 py-1.5 rounded-[10px_2px_10px_2px]">
                      ★ Última página de la temporada
                    </span>
                  ) : unlocked ? (
                    <div className="min-w-[240px]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-black text-[var(--text-dim)] uppercase tracking-wide">
                          Pág. {pageIdx + 2} desbloquea al gastar
                        </span>
                        <span className="text-[11px] font-black tabular-nums text-[var(--accent-gold)]">
                          {spent}/{page.pointsToUnlockNext} PTS
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-gold-dark)] transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="flex items-center gap-1.5 text-[11px] font-black text-[var(--text-soft)] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] px-3 py-1.5 rounded-[10px_2px_10px_2px]">
                      <IconLock className="w-3.5 h-3.5" />
                      Requiere {page.pointsToUnlockNext} PTS gastados en Pág. {pageIdx} ({prevSpent}/{page.pointsToUnlockNext})
                    </span>
                  )}
                </div>

                {/* Cuadrícula de recompensas */}
                <div className="tactile-panel p-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                    {page.rewards.map((reward) => (
                      <RewardCard
                        key={reward.id}
                        reward={reward}
                        owned={progress.ownedRewardIds.includes(reward.id)}
                        canAfford={progress.points >= reward.cost}
                        pageLocked={!unlocked}
                        onUnlock={() => unlock(reward)}
                      />
                    ))}
                  </div>

                  {/* Overlay de página bloqueada */}
                  {!unlocked && (
                    <div className="absolute inset-0 z-10 rounded-[20px_3px_20px_3px] bg-[var(--overlay-scrim)] backdrop-blur-[2px] border-[3px] border-dashed border-[var(--panel-border-soft)] flex flex-col items-center justify-center gap-2 px-4 text-center">
                      <span className="text-[var(--text-dim)]">
                        <IconLock className="w-8 h-8" />
                      </span>
                      <span className="font-black text-sm text-[var(--text-soft)]">
                        Página {pageIdx + 1} bloqueada
                      </span>
                      <span className="text-[11px] text-[var(--text-dim)] max-w-sm">
                        Gasta <b className="text-[var(--accent-gold)]">{page.pointsToUnlockNext} puntos</b> en la página anterior
                        (vas por <b className="text-[var(--accent-gold)]">{prevSpent}</b>) para abrirla.
                      </span>
                    </div>
                  )}
                </div>
              </section>
            );
          })}

          <p className="text-center text-[10px] text-[var(--text-dim)] pb-4">
            {source === 'api'
              ? 'Conectado al backend — el progreso se guarda en el servidor.'
              : 'Modo demostración (mock): el backend del pase aún no está desplegado. Se usará automáticamente en cuanto responda.'}
          </p>
        </div>
      </div>

      {/* ------------------------------------------------------------------ MODAL DE APERTURA DE CAJA */}
      {/* Fuera de cualquier .tactile-panel: su backdrop-filter crearía un containing block
          y el overlay fixed no cubriría la pantalla. */}
      {(isBoxModalOpen || boxOpening) && (
        <div
          className="fixed inset-0 z-50 bg-[var(--overlay-scrim)] backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => !boxOpening && setIsBoxModalOpen(false)}
        >
          <div
            className="tactile-panel w-full max-w-sm p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {boxOpening || !drawnItem ? (
              /* ---------------- FASE 1: caja balanceando ---------------- */
              <>
                <div className="flex justify-center py-4">
                  <BoxArt className="w-28 h-28 bp-box-shake" />
                </div>
                <p className="text-sm font-black text-[var(--text-soft)]">Abriendo caja navideña…</p>
              </>
            ) : (
              /* ---------------- FASE 2: revelado del premio ---------------- */
              <>
                <div className="flex justify-center">
                  <div
                    className={`bp-reveal w-24 h-24 rounded-[20px_3px_20px_3px] border-[3px] flex items-center justify-center text-4xl ${RARITY_STYLES[drawnItem.rarity].border} bg-[var(--panel-card-bg)]`}
                  >
                    {BOX_ITEM_EMOJI[drawnItem.rarity]}
                  </div>
                </div>

                <div className="space-y-1">
                  <span
                    className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-[10px_2px_10px_2px] border ${
                      drawnItem.duplicate
                        ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                        : 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
                    }`}
                  >
                    {drawnItem.duplicate ? '⚠ Repetida' : '★ ¡Nueva!'}
                  </span>
                  <h3 className="text-lg">{drawnItem.itemName}</h3>
                  <p className={`text-xs font-black ${RARITY_STYLES[drawnItem.rarity].label}`}>
                    {RARITY_LABELS[drawnItem.rarity]} · quedan{' '}
                    <b className="text-[var(--accent-crimson)]">{boxesRemaining}</b> cajas
                  </p>
                </div>

                {drawnItem.duplicate && (
                  <div className="bg-[var(--accent-gold-soft)] border border-[var(--accent-gold)] rounded-[10px_2px_10px_2px] p-3 space-y-2">
                    <p className="text-[11px] font-bold text-[var(--accent-gold)]">
                      Ya tenías esta prenda — ¡regálala a otro jugador!
                    </p>
                    <GiftForm onSubmit={giftDrawnItem} />
                  </div>
                )}

                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => {
                      setIsBoxModalOpen(false);
                      if (boxesRemaining > 0) void openBox();
                    }}
                    disabled={boxesRemaining <= 0 || busy}
                    className={`text-xs font-black px-4 py-2 border-[3px] rounded-[14px_3px_14px_3px] ${
                      boxesRemaining > 0 && !busy
                        ? 'tactile-btn-purple'
                        : 'bg-[var(--panel-inset-bg)] border-[var(--panel-border-soft)] text-[var(--text-dim)] cursor-not-allowed'
                    }`}
                  >
                    🎁 Abrir otra ({boxesRemaining})
                  </button>
                  <button
                    onClick={() => setIsBoxModalOpen(false)}
                    className="tactile-btn-dark text-xs px-4 py-2"
                  >
                    Cerrar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
