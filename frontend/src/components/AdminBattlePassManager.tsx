import React, { useEffect, useState } from 'react';
import {
  BattlePassPage as PageModel,
  BattlePassReward,
  MysteryBoxConfig,
  MysteryBoxItem,
  RewardRarity,
  RewardType,
} from '../types/battlePass';
import { battlePassStore, mysteryBoxStore, COST_BY_RARITY, POINTS_TO_UNLOCK_NEXT } from '../services/battlePassMock';
import { catalogApi } from '../services/catalogApi';
import { CatalogAsset } from '../types/catalog';

/**
 * ==========================================================================================
 * GESTOR ADMINISTRATIVO DEL PASE DE BATALLA · estética gamesUDONE
 * ==========================================================================================
 * - Editar metadatos de la temporada (nombre, fechas).
 * - Crear / editar / eliminar páginas (con su requisito de puntos).
 * - Crear / editar / eliminar recompensas dentro de la cuadrícula de cada página.
 * - Opera sobre el store mock compartido con la vista de usuario (sin backend aún).
 *
 * Estilo: tokens CSS de gamesUDONE (`src/styles/platform.css`) — sin colores
 * hardcodeados. El módulo se presenta como un panel táctil sobre el admin base.
 */

const RARITY_OPTIONS: { value: RewardRarity; label: string; badge: string; border: string }[] = [
  { value: 'common', label: 'Común', badge: 'bg-[var(--panel-inset-bg)] text-[var(--text-dim)] border-[var(--text-dim)]', border: 'border-[var(--text-dim)]' },
  { value: 'rare', label: 'Raro', badge: 'bg-[var(--panel-inset-bg)] text-[var(--accent-emerald)] border-[var(--accent-emerald)]', border: 'border-[var(--accent-emerald)]' },
  { value: 'epic', label: 'Épico', badge: 'bg-[var(--panel-inset-bg)] text-[var(--primary-top)] border-[var(--primary-top)]', border: 'border-[var(--primary-top)]' },
  { value: 'legendary', label: 'Legendario', badge: 'bg-[var(--panel-inset-bg)] text-[var(--accent-gold)] border-[var(--accent-gold)]', border: 'border-[var(--accent-gold)]' },
];

const rarityBadge = (r: RewardRarity) => RARITY_OPTIONS.find((o) => o.value === r)?.badge || '';

const RARITY_LABELS: Record<RewardRarity, string> = {
  common: 'Común',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Legendario',
};

/** Emoji de fallback por rareza para prendas del pool sin PNG (misma tabla que la vista usuario). */
const BOX_EMOJI: Record<RewardRarity, string> = {
  common: '🧦',
  rare: '⛄',
  epic: '🎅',
  legendary: '✨',
};

interface AdminBattlePassManagerProps {
  /** Salta a la vista de usuario para previsualizar. */
  onPreview?: () => void;
}

export const AdminBattlePassManager: React.FC<AdminBattlePassManagerProps> = ({ onPreview }) => {
  const [season, setSeason] = useState(() => battlePassStore.cloneSeason());
  const [activePageId, setActivePageId] = useState<number>(season.pages[0]?.id ?? 0);

  // Formulario de temporada (se sincroniza con el store al refrescar)
  const [formName, setFormName] = useState(season.name);
  const [formSubtitle, setFormSubtitle] = useState(season.subtitle);
  const [formStart, setFormStart] = useState(season.startDate.slice(0, 10));
  const [formEnd, setFormEnd] = useState(season.endDate.slice(0, 10));

  // Modal de recompensa
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [editingRewardId, setEditingRewardId] = useState<string | null>(null);
  const [formType, setFormType] = useState<RewardType>('cosmetic');
  const [formRarity, setFormRarity] = useState<RewardRarity>('common');
  const [formRewardName, setFormRewardName] = useState('');
  const [formKind, setFormKind] = useState('');
  const [formQuantity, setFormQuantity] = useState(100);
  const [formCost, setFormCost] = useState(COST_BY_RARITY.common);
  /** Imagen de vista previa de la recompensa (URL o sprite del catálogo). */
  const [formImageUrl, setFormImageUrl] = useState('');

  // Catálogo real para elegir la vista previa (fallback al mock si el backend no responde)
  const [catalogAssets, setCatalogAssets] = useState<CatalogAsset[]>([]);
  useEffect(() => {
    let cancelled = false;
    catalogApi.getCatalogAssets().then((assets) => {
      if (!cancelled) setCatalogAssets(assets);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // ---------------------------------------------- MYSTERY BOX (admin del pool)
  const [boxConfig, setBoxConfig] = useState<MysteryBoxConfig>(() => mysteryBoxStore.getConfig());
  /** Modal de prenda del pool (crear / editar). */
  const [isPoolItemModalOpen, setIsPoolItemModalOpen] = useState(false);
  const [editingPoolItemId, setEditingPoolItemId] = useState<string | null>(null);
  const [poolFormName, setPoolFormName] = useState('');
  const [poolFormKind, setPoolFormKind] = useState('');
  const [poolFormRarity, setPoolFormRarity] = useState<RewardRarity>('common');
  const [poolFormWeight, setPoolFormWeight] = useState(10);
  const [poolFormImageUrl, setPoolFormImageUrl] = useState('');

  const refreshBoxConfig = () => setBoxConfig(mysteryBoxStore.getConfig());

  const refresh = () => {
    const next = battlePassStore.cloneSeason();
    setSeason(next);
    setFormName(next.name);
    setFormSubtitle(next.subtitle);
    setFormStart(next.startDate.slice(0, 10));
    setFormEnd(next.endDate.slice(0, 10));
    if (!next.pages.some((p) => p.id === activePageId)) {
      setActivePageId(next.pages[0]?.id ?? 0);
    }
  };

  const activePage: PageModel | undefined =
    season.pages.find((p) => p.id === activePageId) || season.pages[0];
  const isLastPage = activePage ? activePage.id === season.pages[season.pages.length - 1].id : false;

  const totalRewards = season.pages.reduce((sum, p) => sum + p.rewards.length, 0);
  const totalCost = season.pages.reduce(
    (sum, p) => sum + p.rewards.reduce((s, r) => s + r.cost, 0),
    0,
  );

  // ---------------------------------------------------------------------------------------
  // TEMPORADA
  // ---------------------------------------------------------------------------------------
  const handleSaveSeason = () => {
    battlePassStore.updateSeason({
      name: formName.trim() || 'Temporada sin nombre',
      subtitle: formSubtitle.trim(),
      startDate: formStart,
      endDate: formEnd,
    });
    refresh();
  };

  // ---------------------------------------------------------------------------------------
  // PÁGINAS
  // ---------------------------------------------------------------------------------------
  const handleAddPage = () => {
    const id = battlePassStore.addPage();
    refresh();
    setActivePageId(id);
  };

  const handleDeletePage = () => {
    if (!activePage) return;
    if (
      !window.confirm(
        `¿Eliminar la página "${activePage.title}" con sus ${activePage.rewards.length} recompensas? Esta acción no se puede deshacer.`,
      )
    )
      return;
    battlePassStore.deletePage(activePage.id);
    refresh();
  };

  const handlePageField = (field: 'title' | 'subtitle' | 'pointsToUnlockNext', value: string | number) => {
    if (!activePage) return;
    battlePassStore.updatePage(activePage.id, { [field]: value } as any);
    // Solo refrescar la copia local sin tocar el formulario de temporada
    const next = battlePassStore.cloneSeason();
    setSeason(next);
  };

  // ---------------------------------------------------------------------------------------
  // RECOMPENSAS
  // ---------------------------------------------------------------------------------------
  const openCreateReward = () => {
    setEditingRewardId(null);
    setFormType('cosmetic');
    setFormRarity('common');
    setFormRewardName('');
    setFormKind('');
    setFormQuantity(100);
    setFormCost(COST_BY_RARITY.common);
    setFormImageUrl('');
    setIsRewardModalOpen(true);
  };

  const openEditReward = (reward: BattlePassReward) => {
    setEditingRewardId(reward.id);
    setFormType(reward.type);
    setFormRarity(reward.rarity);
    setFormRewardName(reward.name);
    setFormKind(reward.kind || '');
    setFormQuantity(reward.quantity || 100);
    setFormCost(reward.cost);
    setFormImageUrl(reward.imageUrl || '');
    setIsRewardModalOpen(true);
  };

  const handleRarityChange = (rarity: RewardRarity) => {
    setFormRarity(rarity);
    setFormCost(COST_BY_RARITY[rarity]); // coste sugerido por rareza
  };

  const handleSaveReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePage) return;
    if (!formRewardName.trim()) {
      alert('Escribe un nombre para la recompensa.');
      return;
    }

    const data = {
      type: formType,
      rarity: formRarity,
      name: formRewardName.trim(),
      cost: Math.max(1, Number(formCost) || 1),
      kind: formType === 'cosmetic' ? formKind.trim() || undefined : undefined,
      quantity: formType === 'currency' ? Math.max(1, Number(formQuantity) || 1) : undefined,
      imageUrl: formImageUrl.trim() || null,
    };

    if (editingRewardId) {
      battlePassStore.updateReward(editingRewardId, data);
    } else {
      battlePassStore.addReward(activePage.id, data);
    }
    refresh();
    setIsRewardModalOpen(false);
  };

  const handleDeleteReward = (reward: BattlePassReward) => {
    if (!activePage) return;
    if (!window.confirm(`¿Eliminar la recompensa "${reward.name}"?`)) return;
    battlePassStore.deleteReward(activePage.id, reward.id);
    refresh();
  };

  // ---------------------------------------------------------------------------------------
  // MYSTERY BOX — administración del pool
  // ---------------------------------------------------------------------------------------
  const handleBoxesPerPage = (n: number) => {
    mysteryBoxStore.setBoxesPerPage(n);
    refreshBoxConfig();
  };

  const openCreatePoolItem = () => {
    setEditingPoolItemId(null);
    setPoolFormName('');
    setPoolFormKind('');
    setPoolFormRarity('common');
    setPoolFormWeight(10);
    setPoolFormImageUrl('');
    setIsPoolItemModalOpen(true);
  };

  const openEditPoolItem = (item: MysteryBoxItem) => {
    setEditingPoolItemId(item.id);
    setPoolFormName(item.name);
    setPoolFormKind(item.kind);
    setPoolFormRarity(item.rarity);
    setPoolFormWeight(item.weight);
    setPoolFormImageUrl(item.imageUrl || '');
    setIsPoolItemModalOpen(true);
  };

  const handleSavePoolItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!poolFormName.trim()) {
      alert('Escribe un nombre para la prenda.');
      return;
    }
    const data = {
      name: poolFormName.trim(),
      kind: poolFormKind.trim() || 'Accesorio',
      rarity: poolFormRarity,
      weight: Math.max(1, Math.min(100, Number(poolFormWeight) || 1)),
      imageUrl: poolFormImageUrl.trim() || null,
    };

    if (editingPoolItemId) {
      mysteryBoxStore.updatePoolItem(editingPoolItemId, data);
    } else {
      mysteryBoxStore.addPoolItem(data);
    }
    refreshBoxConfig();
    setIsPoolItemModalOpen(false);
  };

  const handleDeletePoolItem = (item: MysteryBoxItem) => {
    if (!window.confirm(`¿Eliminar "${item.name}" del pool de la caja?`)) return;
    try {
      mysteryBoxStore.deletePoolItem(item.id);
      refreshBoxConfig();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'No se pudo eliminar.');
    }
  };

  const handleResetBoxConfig = () => {
    if (!window.confirm('¿Restaurar el pool de la caja y las cajas por página a los valores por defecto?')) return;
    mysteryBoxStore.resetConfig();
    refreshBoxConfig();
  };

  const poolWeightTotal = boxConfig.pool.reduce((sum, i) => sum + i.weight, 0);

  // Sincroniza el formulario de temporada cuando cambia el store
  useEffect(() => {
    setFormName(season.name);
    setFormSubtitle(season.subtitle);
    setFormStart(season.startDate.slice(0, 10));
    setFormEnd(season.endDate.slice(0, 10));
  }, [season]);

  const inputCls =
    'w-full bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[10px_2px_10px_2px] px-3 py-2 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary-border)]';

  const labelCls = 'block text-[var(--text-soft)] font-bold mb-1 text-xs';

  const sectionCls =
    'bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[20px_3px_20px_3px] p-5 shadow-[var(--bevel-inset)] space-y-4';

  return (
    <>
    <div className="platform-skin tactile-panel p-6 space-y-6 max-w-6xl">
      {/* ------------------------------------------------------------------ CABECERA */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider text-[var(--text-dim)] uppercase block mb-1">
            ADMINISTRACIÓN / PASE DE BATALLA
          </span>
          <h1 className="text-3xl text-[var(--text-main)] tracking-tight">Diseña la temporada.</h1>
          <p className="text-xs text-[var(--text-soft)] font-medium mt-1">
            Temporada, páginas y recompensas. Los cambios se ven al instante en la vista de usuario.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (window.confirm('¿Restablecer el pase de batalla a los datos por defecto?')) {
                battlePassStore.reset();
                refresh();
                setActivePageId(battlePassStore.getSeason().pages[0]?.id ?? 0);
              }
            }}
            className="tactile-btn-dark px-4 py-2.5 text-xs"
          >
            ↺ Restablecer
          </button>
          {onPreview && (
            <button
              onClick={onPreview}
              className="tactile-btn-purple px-5 py-2.5 text-xs"
            >
              <span>↗</span>
              <span>Ver como usuario</span>
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------ KPIS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[var(--panel-card-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[14px_3px_14px_3px] p-4 flex items-center gap-3.5">
          <div className="text-2xl font-black text-[var(--primary-top)]">{season.pages.length}</div>
          <div className="text-xs font-bold text-[var(--primary-top)]">páginas de temporada</div>
        </div>
        <div className="bg-[var(--panel-card-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[14px_3px_14px_3px] p-4 flex items-center gap-3.5">
          <div className="text-2xl font-black text-[var(--accent-emerald)]">{totalRewards}</div>
          <div className="text-xs font-bold text-[var(--accent-emerald)]">recompensas publicadas</div>
        </div>
        <div className="bg-[var(--panel-card-bg)] border-[3px] border-[var(--accent-gold)] rounded-[14px_3px_14px_3px] p-4 flex items-center gap-3.5">
          <div className="text-2xl font-black text-[var(--accent-gold)]">{POINTS_TO_UNLOCK_NEXT}</div>
          <div className="text-xs font-bold text-[var(--accent-gold)]">pts para abrir la siguiente</div>
        </div>
        <div className="bg-[var(--panel-card-bg)] border-[3px] border-[var(--primary-border)] rounded-[14px_3px_14px_3px] p-4 flex items-center gap-3.5">
          <div className="text-2xl font-black text-[var(--primary-border)]">{totalCost}</div>
          <div className="text-xs font-bold text-[var(--primary-border)]">pts en recompensas (valor total)</div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ TEMPORADA */}
      <div className={sectionCls}>
        <div className="flex items-center gap-2">
          <span className="text-base">⭐</span>
          <h2 className="text-base text-[var(--text-main)]">Temporada</h2>
          <span className="text-[10px] font-mono text-[var(--text-dim)]">{season.id}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Nombre</label>
            <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Subtítulo</label>
            <input
              type="text"
              value={formSubtitle}
              onChange={(e) => setFormSubtitle(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Fecha de inicio</label>
            <input
              type="date"
              value={formStart}
              onChange={(e) => setFormStart(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Fecha de fin</label>
            <input type="date" value={formEnd} onChange={(e) => setFormEnd(e.target.value)} className={inputCls} />
          </div>
        </div>

        <div className="flex justify-end">
          <button onClick={handleSaveSeason} className="tactile-btn-purple px-5 py-2.5 text-xs">
            ✓ Guardar temporada
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------ PÁGINAS */}
      <div className={sectionCls}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-base">📄</span>
            <h2 className="text-base text-[var(--text-main)]">Páginas</h2>
            <span className="bg-[var(--panel-card-bg)] text-[var(--primary-border)] font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-[var(--panel-border-soft)]">
              {season.pages.length} páginas
            </span>
          </div>
          <button onClick={handleAddPage} className="tactile-btn-purple px-4 py-2 text-xs">
            <span>+</span>
            <span>Nueva página</span>
          </button>
        </div>

        {/* Chips de navegación de páginas */}
        <div className="flex flex-wrap items-center gap-2">
          {season.pages.map((page, i) => (
            <button
              key={page.id}
              onClick={() => setActivePageId(page.id)}
              className={`text-[11px] font-bold px-3 py-1.5 rounded-[14px_3px_14px_3px] border-[3px] transition-all ${
                page.id === activePage?.id
                  ? 'bg-[var(--primary-mid)] text-white border-[var(--primary-border)] shadow-[var(--bevel-btn-primary)]'
                  : 'bg-[var(--panel-card-bg)] text-[var(--text-soft)] border-[var(--panel-border-faint)] hover:brightness-125'
              }`}
            >
              Pág. {i + 1} · {page.title}
              {i === season.pages.length - 1 && (
                <span className={page.id === activePage?.id ? ' text-[var(--accent-gold)]' : ' text-[var(--accent-gold)]'}> ★</span>
              )}
            </button>
          ))}
        </div>

        {/* Detalle de la página activa */}
        {activePage && (
          <div className="border-t border-[var(--panel-border-soft)] pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Título</label>
                <input
                  type="text"
                  value={activePage.title}
                  onChange={(e) => handlePageField('title', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Subtítulo</label>
                <input
                  type="text"
                  value={activePage.subtitle}
                  onChange={(e) => handlePageField('subtitle', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  Puntos para abrir la siguiente página
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={isLastPage}
                  value={activePage.pointsToUnlockNext}
                  onChange={(e) => handlePageField('pointsToUnlockNext', Math.max(0, Number(e.target.value) || 0))}
                  className={`${inputCls} disabled:text-[var(--text-dim)] disabled:opacity-60`}
                />
                {isLastPage && <span className="text-[10px] text-[var(--text-dim)]">Última página: no aplica</span>}
              </div>
            </div>

            {/* Recompensas de la página */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm text-[var(--text-main)]">Recompensas</h3>
                <span className="text-[11px] text-[var(--text-soft)]">
                  {activePage.rewards.length} items · valor {activePage.rewards.reduce((s, r) => s + r.cost, 0)} pts
                </span>
              </div>
              <button onClick={openCreateReward} className="tactile-btn-dark px-4 py-2 text-xs">
                <span>+</span>
                <span>Nueva recompensa</span>
              </button>
            </div>

            {activePage.rewards.length === 0 ? (
              <div className="border-2 border-dashed border-[var(--panel-border-soft)] rounded-[20px_3px_20px_3px] p-8 text-center text-xs text-[var(--text-soft)]">
                Esta página aún no tiene recompensas. Añade al menos una para que los jugadores tengan qué desbloquear.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                {activePage.rewards.map((reward) => (
                  <div
                    key={reward.id}
                    className={`relative rounded-[14px_3px_14px_3px] border-[3px] bg-[var(--panel-card-bg)] p-3 flex flex-col items-center text-center min-h-[150px] ${
                      RARITY_OPTIONS.find((o) => o.value === reward.rarity)?.border || 'border-[var(--text-dim)]'
                    }`}
                    title={`${reward.name} — ${RARITY_LABELS[reward.rarity]} — ${reward.cost} pts`}
                  >
                    {/* Acciones */}
                    <div className="absolute top-1.5 right-1.5 flex gap-1">
                      <button
                        onClick={() => openEditReward(reward)}
                        className="w-6 h-6 rounded-[8px_2px_8px_2px] bg-[var(--panel-inset-bg)] text-[var(--text-soft)] hover:text-[var(--primary-border)] hover:brightness-125 text-[10px] flex items-center justify-center transition-all border border-[var(--panel-border-soft)]"
                        title="Editar recompensa"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => handleDeleteReward(reward)}
                        className="w-6 h-6 rounded-[8px_2px_8px_2px] bg-[var(--panel-inset-bg)] text-[var(--accent-crimson)] hover:brightness-125 text-[10px] flex items-center justify-center transition-all border border-[var(--accent-crimson)]"
                        title="Eliminar recompensa"
                      >
                        🗑
                      </button>
                    </div>

                    {/* Icono de tipo o vista previa elegida */}
                    <div className="w-10 h-10 rounded-[10px_2px_10px_2px] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] flex items-center justify-center text-lg mt-2 overflow-hidden">
                      {reward.imageUrl ? (
                        <img
                          key={reward.imageUrl}
                          src={reward.imageUrl}
                          alt={reward.name}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <span>{reward.type === 'currency' ? '🪙' : '👕'}</span>
                      )}
                    </div>

                    <span className="mt-1.5 text-[11px] font-bold leading-tight text-[var(--text-main)] line-clamp-2 break-words">
                      {reward.name}
                    </span>

                    <span
                      className={`text-[8px] font-black uppercase tracking-wide px-1.5 py-0.5 rounded border mt-1 ${rarityBadge(
                        reward.rarity,
                      )}`}
                    >
                      {RARITY_LABELS[reward.rarity]}
                    </span>

                    <span className="text-[10px] font-black text-[var(--text-soft)] mt-auto pt-1.5">
                      {reward.cost} PTS
                      {reward.type === 'currency' && reward.quantity ? ` · ×${reward.quantity}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Eliminar página */}
            <div className="flex justify-end pt-2 border-t border-[var(--panel-border-faint)]">
              <button
                onClick={handleDeletePage}
                className="text-[11px] font-bold text-[var(--accent-crimson)] hover:underline transition-colors"
              >
                🗑 Eliminar esta página
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ MYSTERY BOX */}
      <div className={sectionCls}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-base">🎁</span>
            <h2 className="text-base text-[var(--text-main)]">Caja Navideña (mystery box)</h2>
            <span className="bg-[var(--panel-card-bg)] text-[var(--accent-crimson)] font-bold text-[10px] px-2.5 py-0.5 rounded-[10px_2px_10px_2px] border border-[var(--accent-crimson)]">
              {boxConfig.pool.length} prendas en el pool
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleResetBoxConfig} className="tactile-btn-dark px-4 py-2 text-xs">
              ↺ Restaurar pool
            </button>
            <button onClick={openCreatePoolItem} className="tactile-btn-purple px-4 py-2 text-xs">
              <span>+</span>
              <span>Nueva prenda</span>
            </button>
          </div>
        </div>

        <p className="text-[11px] text-[var(--text-soft)]">
          Las cajas se ganan al completar páginas del pase. Al abrirla se sortea una prenda del pool
          según su peso — <b className="text-[var(--accent-gold)]">el peso ES el % de aparición</b> (la
          suma debe ser 100 para que los porcentajes sean directos). Las repetidas se pueden regalar.
        </p>

        {/* Config: cajas por página + suma de pesos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Cajas por página completada</label>
            <input
              type="number"
              min={0}
              max={10}
              value={boxConfig.boxesPerPage}
              onChange={(e) => handleBoxesPerPage(Number(e.target.value) || 0)}
              className={inputCls}
            />
            <span className="text-[10px] text-[var(--text-dim)]">
              Máximo teórico: {boxConfig.boxesPerPage * season.pages.length} cajas por temporada
            </span>
          </div>
          <div>
            <label className={labelCls}>Suma de pesos del pool</label>
            <div
              className={`${inputCls} flex items-center justify-between ${
                poolWeightTotal === 100
                  ? 'border-[var(--accent-emerald)]'
                  : 'border-[var(--accent-gold)]'
              }`}
            >
              <span
                className={`font-black tabular-nums ${
                  poolWeightTotal === 100 ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-gold)]'
                }`}
              >
                {poolWeightTotal}
              </span>
              <span className="text-[10px] text-[var(--text-dim)]">
                {poolWeightTotal === 100 ? '✓ los pesos son ya % directos' : 'los % se recalculan al sortear'}
              </span>
            </div>
          </div>
          <div>
            <label className={labelCls}>Vista previa del sorteo</label>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {boxConfig.pool.map((item) => (
                <span
                  key={item.id}
                  title={`${item.name} — ${item.weight}%`}
                  className={`text-[10px] font-black px-2 py-1 rounded-[10px_2px_10px_2px] border ${rarityBadge(
                    item.rarity,
                  )}`}
                >
                  {item.name.length > 14 ? `${item.name.slice(0, 13)}…` : item.name} ·{' '}
                  {poolWeightTotal > 0 ? Math.round((item.weight / poolWeightTotal) * 100) : 0}%
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Grid del pool */}
        <div className="border-t border-[var(--panel-border-soft)] pt-4">
          {boxConfig.pool.length === 0 ? (
            <div className="border-2 border-dashed border-[var(--panel-border-soft)] rounded-[20px_3px_20px_3px] p-8 text-center text-xs text-[var(--text-soft)]">
              El pool está vacío. Añade al menos una prenda para que las cajas tengan contenido.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
              {boxConfig.pool.map((item) => (
                <div
                  key={item.id}
                  className={`relative rounded-[14px_3px_14px_3px] border-[3px] bg-[var(--panel-card-bg)] p-3 flex flex-col items-center text-center min-h-[150px] ${
                    RARITY_OPTIONS.find((o) => o.value === item.rarity)?.border || 'border-[var(--text-dim)]'
                  }`}
                  title={`${item.name} — peso ${item.weight} (${
                    poolWeightTotal > 0 ? Math.round((item.weight / poolWeightTotal) * 100) : 0
                  }%)`}
                >
                  {/* Acciones */}
                  <div className="absolute top-1.5 right-1.5 flex gap-1">
                    <button
                      onClick={() => openEditPoolItem(item)}
                      className="w-6 h-6 rounded-[8px_2px_8px_2px] bg-[var(--panel-inset-bg)] text-[var(--text-soft)] hover:text-[var(--primary-border)] hover:brightness-125 text-[10px] flex items-center justify-center transition-all border border-[var(--panel-border-soft)]"
                      title="Editar prenda"
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => handleDeletePoolItem(item)}
                      className="w-6 h-6 rounded-[8px_2px_8px_2px] bg-[var(--panel-inset-bg)] text-[var(--accent-crimson)] hover:brightness-125 text-[10px] flex items-center justify-center transition-all border border-[var(--accent-crimson)]"
                      title="Eliminar prenda"
                    >
                      🗑
                    </button>
                  </div>

                  {/* PNG o emoji según rareza */}
                  <div className="w-10 h-10 rounded-[10px_2px_10px_2px] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] flex items-center justify-center text-lg mt-2 overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        key={item.imageUrl}
                        src={item.imageUrl}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <span>{BOX_EMOJI[item.rarity]}</span>
                    )}
                  </div>

                  <span className="mt-1.5 text-[11px] font-bold leading-tight text-[var(--text-main)] line-clamp-2 break-words">
                    {item.name}
                  </span>

                  <span
                    className={`text-[8px] font-black uppercase tracking-wide px-1.5 py-0.5 rounded border mt-1 ${rarityBadge(
                      item.rarity,
                    )}`}
                  >
                    {RARITY_LABELS[item.rarity]}
                  </span>

                  <span className="text-[10px] font-black text-[var(--accent-gold)] mt-auto pt-1.5 tabular-nums">
                    {item.weight} pts ·{' '}
                    {poolWeightTotal > 0 ? Math.round((item.weight / poolWeightTotal) * 100) : 0}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      </div>

      {/* ------------------------------------------------------ MODAL DE RECOMPENSA
          Vive FUERA del panel táctil: `backdrop-filter` convertiría al panel en
          contenedor de posicionamiento `fixed` y el modal no cubriría la pantalla. */}
      {isRewardModalOpen && (
        <div className="fixed inset-0 z-50 bg-[var(--overlay-scrim)] backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="tactile-panel p-6 max-w-md w-full space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base text-[var(--text-main)]">
                {editingRewardId ? 'Editar recompensa' : 'Nueva recompensa'}
              </h3>
              <button
                type="button"
                onClick={() => setIsRewardModalOpen(false)}
                className="icon-close-x-btn"
                title="Cerrar"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[var(--text-soft)]">
              Se añadirá a la página «{activePage?.title}» {editingRewardId ? '' : '(al final de la cuadrícula)'}.
            </p>

            <form onSubmit={handleSaveReward} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Tipo</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as RewardType)}
                    className={inputCls}
                  >
                    <option value="cosmetic">Cosmético</option>
                    <option value="currency">Monedas</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Rareza (sugiere coste)</label>
                  <select
                    value={formRarity}
                    onChange={(e) => handleRarityChange(e.target.value as RewardRarity)}
                    className={inputCls}
                  >
                    {RARITY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label} ({COST_BY_RARITY[o.value]} pts)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Nombre</label>
                <input
                  type="text"
                  required
                  value={formRewardName}
                  onChange={(e) => setFormRewardName(e.target.value)}
                  placeholder={formType === 'currency' ? 'Monedas Toonix' : 'Cabello Galaxy'}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {formType === 'cosmetic' ? (
                  <div>
                    <label className={labelCls}>Categoría</label>
                    <input
                      type="text"
                      value={formKind}
                      onChange={(e) => setFormKind(e.target.value)}
                      placeholder="Cabello, Accesorio..."
                      className={inputCls}
                    />
                  </div>
                ) : (
                  <div>
                    <label className={labelCls}>Cantidad</label>
                    <input
                      type="number"
                      min={1}
                      value={formQuantity}
                      onChange={(e) => setFormQuantity(Number(e.target.value))}
                      className={inputCls}
                    />
                  </div>
                )}

                <div>
                  <label className={labelCls}>Coste en puntos</label>
                  <input
                    type="number"
                    min={1}
                    value={formCost}
                    onChange={(e) => setFormCost(Number(e.target.value))}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* ---------------------------------------------------- VISTA PREVIA (PNG) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className={`${labelCls} mb-0`}>Vista previa del objeto (PNG)</label>
                  {formImageUrl && (
                    <button
                      type="button"
                      onClick={() => setFormImageUrl('')}
                      className="text-[10px] font-bold text-[var(--accent-crimson)] hover:underline"
                    >
                      Quitar imagen
                    </button>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  {/* Preview en vivo */}
                  <div className="w-16 h-16 shrink-0 rounded-[10px_2px_10px_2px] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] flex items-center justify-center overflow-hidden">
                    {formImageUrl ? (
                      <img
                        key={formImageUrl}
                        src={formImageUrl}
                        alt="Vista previa"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <span className="text-xl">{formType === 'currency' ? '🪙' : '👕'}</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    {/* Selector del catálogo (backend real o mock) */}
                    <select
                      value={
                        catalogAssets.some((a) => (a.thumbnailUrl || a.spriteUrl) === formImageUrl)
                          ? formImageUrl
                          : ''
                      }
                      onChange={(e) => setFormImageUrl(e.target.value)}
                      className={inputCls}
                    >
                      <option value="">
                        {catalogAssets.length > 0
                          ? '— Elegir un asset del catálogo —'
                          : '— Catálogo no disponible —'}
                      </option>
                      {catalogAssets.map((a) => (
                        <option key={a.id} value={a.thumbnailUrl || a.spriteUrl}>
                          {a.categoryName} · {a.name}
                        </option>
                      ))}
                    </select>

                    {/* O URL manual (PNG del repositorio o externa) */}
                    <input
                      type="text"
                      value={formImageUrl}
                      onChange={(e) => setFormImageUrl(e.target.value)}
                      placeholder="https://… o /uploads/objeto.png"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[var(--panel-card-bg)] border border-[var(--accent-gold)] text-[var(--accent-gold)] p-3 rounded-[10px_2px_10px_2px] text-[11px] leading-relaxed">
                ⓘ El coste se aplica en la vista de usuario: el jugador gasta puntos para desbloquearla.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRewardModalOpen(false)}
                  className="tactile-btn-dark px-4 py-2 text-xs"
                >
                  Cancelar
                </button>
                <button type="submit" className="tactile-btn-purple px-5 py-2 text-xs">
                  {editingRewardId ? 'Guardar cambios' : 'Crear recompensa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------ MODAL DE PRENDA DEL POOL
          Vive FUERA del panel táctil (mismo motivo que el modal de recompensa). */}
      {isPoolItemModalOpen && (
        <div className="fixed inset-0 z-50 bg-[var(--overlay-scrim)] backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="tactile-panel p-6 max-w-md w-full space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base text-[var(--text-main)]">
                {editingPoolItemId ? 'Editar prenda del pool' : 'Nueva prenda del pool'}
              </h3>
              <button
                type="button"
                onClick={() => setIsPoolItemModalOpen(false)}
                className="icon-close-x-btn"
                title="Cerrar"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePoolItem} className="space-y-4">
              <div>
                <label className={labelCls}>Nombre de la prenda</label>
                <input
                  type="text"
                  value={poolFormName}
                  onChange={(e) => setPoolFormName(e.target.value)}
                  placeholder="Gorro de Papá Noel"
                  className={inputCls}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Categoría</label>
                  <input
                    type="text"
                    value={poolFormKind}
                    onChange={(e) => setPoolFormKind(e.target.value)}
                    placeholder="Accesorio, Ropa superior..."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Rareza</label>
                  <select
                    value={poolFormRarity}
                    onChange={(e) => setPoolFormRarity(e.target.value as RewardRarity)}
                    className={inputCls}
                  >
                    {RARITY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  Peso ( % de aparición ) — suma actual: {poolWeightTotal}
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={poolFormWeight}
                  onChange={(e) => setPoolFormWeight(Number(e.target.value) || 1)}
                  className={inputCls}
                />
                <span className="text-[10px] text-[var(--text-dim)]">
                  Sale proporcionalmente al resto: si la suma es 100, este valor es ya su % directo.
                </span>
              </div>

              {/* Vista previa PNG (catálogo o URL) */}
              <div className="space-y-2">
                <label className={`${labelCls} mb-0`}>Imagen de la prenda (PNG, opcional)</label>
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 shrink-0 rounded-[10px_2px_10px_2px] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] flex items-center justify-center overflow-hidden">
                    {poolFormImageUrl ? (
                      <img
                        key={poolFormImageUrl}
                        src={poolFormImageUrl}
                        alt="Vista previa"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <span className="text-xl">{BOX_EMOJI[poolFormRarity]}</span>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <select
                      value={
                        catalogAssets.some((a) => (a.thumbnailUrl || a.spriteUrl) === poolFormImageUrl)
                          ? poolFormImageUrl
                          : ''
                      }
                      onChange={(e) => setPoolFormImageUrl(e.target.value)}
                      className={inputCls}
                    >
                      <option value="">
                        {catalogAssets.length > 0
                          ? '— Elegir un asset del catálogo —'
                          : '— Catálogo no disponible —'}
                      </option>
                      {catalogAssets.map((a) => (
                        <option key={a.id} value={a.thumbnailUrl || a.spriteUrl}>
                          {a.categoryName} · {a.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={poolFormImageUrl}
                      onChange={(e) => setPoolFormImageUrl(e.target.value)}
                      placeholder="https://… o /uploads/objeto.png"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[var(--panel-card-bg)] border border-[var(--accent-gold)] text-[var(--accent-gold)] p-3 rounded-[10px_2px_10px_2px] text-[11px] leading-relaxed">
                ⓘ Las prendas repetidas que salgan se podrán regalar a otros usuarios desde la vista de
                usuario.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPoolItemModalOpen(false)}
                  className="tactile-btn-dark px-4 py-2 text-xs"
                >
                  Cancelar
                </button>
                <button type="submit" className="tactile-btn-purple px-5 py-2 text-xs">
                  {editingPoolItemId ? 'Guardar cambios' : 'Crear prenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
