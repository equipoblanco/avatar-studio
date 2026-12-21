import React, { useState, useEffect } from 'react';
import { Category, CatalogAsset } from '../types/catalog';
import { IncompatibilityRule } from '../types/incompatibility';
import { catalogApi } from '../services/catalogApi';

interface EditorCatalogPanelProps {
  categories: Category[];
  currentCategoryCode?: string;
  onSelectCategoryCode?: (code: string) => void;
  equippedAssets: Record<string, CatalogAsset | null>;
  incompatibilityRules?: IncompatibilityRule[];
  onEquipAsset: (categoryCode: string, asset: CatalogAsset) => void;
  onUnequipAsset?: (categoryCode: string) => void;
  userId?: number;
}

interface ActiveConflict {
  candidateAsset: CatalogAsset;
  equippedAsset: CatalogAsset;
  rule: IncompatibilityRule;
}

export const EditorCatalogPanel: React.FC<EditorCatalogPanelProps> = ({
  categories,
  currentCategoryCode = 'peinado',
  equippedAssets,
  incompatibilityRules = [],
  onEquipAsset,
  onUnequipAsset,
  userId = 1,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [assets, setAssets] = useState<CatalogAsset[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Alerta modal por incompatibilidad de capas cruzadas
  const [activeConflict, setActiveConflict] = useState<ActiveConflict | null>(null);

  const activeCategory = categories.find((c) => c.code === currentCategoryCode);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await catalogApi.getCatalogAssets({
        categoryCode: currentCategoryCode,
        query: searchQuery,
        userId: userId,
        availableOnly: true,
      });

      // Filtrar activos vacíos redundantes
      const validAssets = data.filter(
        (a) =>
          a.spriteUrl &&
          !(a.categoryCode === 'cuerpo_base' && a.name?.toLowerCase().includes('mango')) &&
          !a.tags?.includes('vacio') &&
          a.name !== 'Torso Básico Neutro' &&
          a.name !== 'Sin Accesorio' &&
          a.name !== 'Cabeza Rapada / Lisa'
      );
      setAssets(validAssets);
    } catch (err: any) {
      setError(err.message || 'Error al cargar catálogo');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [currentCategoryCode, searchQuery, userId]);

  const checkConflict = (candidate: CatalogAsset): ActiveConflict | null => {
    for (const [slotCode, equipped] of Object.entries(equippedAssets)) {
      if (!equipped || slotCode === candidate.categoryCode) continue;

      const matchingRule = incompatibilityRules.find((rule) => {
        return (
          (rule.assetAId === candidate.id && rule.assetBId === equipped.id) ||
          (rule.assetAId === equipped.id && rule.assetBId === candidate.id)
        );
      });

      if (matchingRule) {
        return {
          candidateAsset: candidate,
          equippedAsset: equipped,
          rule: matchingRule,
        };
      }
    }
    return null;
  };

  const handleSelectAsset = (asset: CatalogAsset) => {
    const conflict = checkConflict(asset);

    if (conflict) {
      setActiveConflict(conflict);
      return;
    }

    onEquipAsset(asset.categoryCode, asset);
  };

  const handleResolveConflictAndEquip = () => {
    if (!activeConflict) return;
    if (onUnequipAsset) {
      onUnequipAsset(activeConflict.equippedAsset.categoryCode);
    }
    onEquipAsset(activeConflict.candidateAsset.categoryCode, activeConflict.candidateAsset);
    setActiveConflict(null);
  };

  const equippedInCurrentSlot = equippedAssets[currentCategoryCode];

  return (
    <div className="w-full flex flex-col h-full space-y-4">
      {/* Buscador de la categoría */}
      <div className="relative">
        <input
          type="text"
          placeholder={`Buscar en ${activeCategory?.name.toLowerCase() || 'piezas'}... /`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[10px_2px_10px_2px] pl-9 pr-8 py-2.5 text-xs text-[var(--text-main)] placeholder:text-[var(--text-dim)] outline-none focus:border-[var(--primary-border)]"
        />
        <span className="absolute left-3 top-3 text-[var(--text-dim)] text-xs">🔍</span>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-2.5 text-[var(--text-dim)] hover:text-[var(--text-main)] text-xs"
          >
            ✕
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 bg-[var(--accent-crimson-soft)] border-[3px] border-[var(--accent-crimson)] text-[var(--accent-crimson)] text-xs rounded-[14px_3px_14px_3px]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center h-48 text-[var(--text-soft)] text-xs space-y-2">
          <div className="w-7 h-7 border-[3px] border-[var(--primary-top)] border-t-transparent rounded-full animate-spin" />
          <span className="font-bold">Cargando piezas...</span>
        </div>
      ) : (
        /* Cuadrícula de Piezas del Catálogo (siempre visible) */
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

          {/* 1. Opción de Desequipar / Sin prenda (disponible para todas las categorías cosméticas) */}
          {currentCategoryCode !== 'cuerpo_base' && (
            <button
              type="button"
              onClick={() => onUnequipAsset && onUnequipAsset(currentCategoryCode)}
              title="Ninguno / Desequipar"
              className={`p-3 rounded-[14px_3px_14px_3px] flex items-center justify-center transition-all cursor-pointer relative aspect-square ${equippedInCurrentSlot === null || equippedInCurrentSlot === undefined
                  ? 'bg-[var(--primary-soft)] border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                  : 'bg-[var(--panel-card-bg)] border border-[var(--panel-border-soft)] hover:brightness-125'
                }`}
            >
              {(equippedInCurrentSlot === null || equippedInCurrentSlot === undefined) && (
                <div className="w-5 h-5 rounded-full bg-[var(--primary-mid)] text-white text-[10px] font-black flex items-center justify-center absolute top-2 right-2 shadow-[var(--bevel-btn-secondary)]">
                  ✓
                </div>
              )}

              <div className="w-full h-full flex items-center justify-center text-[var(--text-dim)]">
                <svg viewBox="0 0 24 24" className="w-12 h-12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </div>
            </button>
          )}

          {/* 2. Renderizar los activos que SÍ existen */}
          {assets.map((asset) => {
            const isEquipped = equippedInCurrentSlot?.id === asset.id;
            const conflict = checkConflict(asset);

            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => handleSelectAsset(asset)}
                title={conflict ? `Incompatible con ${conflict.equippedAsset.name}` : asset.name}
                className={`p-3 rounded-[14px_3px_14px_3px] flex items-center justify-center transition-all cursor-pointer relative aspect-square ${isEquipped
                    ? 'bg-[var(--primary-soft)] border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                    : conflict
                      ? 'bg-[var(--accent-crimson-soft)] border border-[var(--accent-crimson)] hover:brightness-125'
                      : 'bg-[var(--panel-card-bg)] border border-[var(--panel-border-soft)] hover:brightness-125'
                  }`}
              >
                {/* Badge de selección check morado */}
                {isEquipped && (
                  <div className="w-5 h-5 rounded-full bg-[var(--primary-mid)] text-white text-[10px] font-black flex items-center justify-center absolute top-2 right-2 shadow-[var(--bevel-btn-secondary)]">
                    ✓
                  </div>
                )}

                {/* Badge de conflicto */}
                {conflict && (
                  <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[var(--accent-crimson)] text-white text-[9px] font-black flex items-center justify-center shadow-[var(--bevel-btn-secondary)]">
                    !
                  </span>
                )}

                {/* Sprite de la prenda centrado y más grande */}
                <div className="w-full h-full flex items-center justify-center p-2">
                  <img
                    src={asset.thumbnailUrl || asset.spriteUrl}
                    alt={asset.name}
                    className="w-full h-full max-h-24 max-w-24 object-contain filter drop-shadow-2xs select-none transition-transform hover:scale-105"
                    draggable={false}
                  />
                </div>
              </button>
            );
          })}

          {/* 3. Mensaje de "No se encontraron piezas" si la lista está vacía */}
          {assets.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center h-40 text-center p-6 bg-[var(--panel-inset-bg)] rounded-[20px_3px_20px_3px] border-[3px] border-dashed border-[var(--panel-border-soft)] mt-2">
              <span className="text-3xl mb-2">🔍</span>
              <h4 className="font-bold text-[var(--text-main)] text-xs mb-1">
                No se encontraron piezas
              </h4>
              <p className="text-[11px] text-[var(--text-soft)] max-w-xs">
                {searchQuery
                  ? `Sin resultados para "${searchQuery}".`
                  : 'No hay piezas disponibles en esta categoría.'}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="tactile-btn-dark mt-3 px-3 py-1 text-[11px] font-bold"
                >
                  Ver todas
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal de Conflicto de Incompatibilidad */}
      {activeConflict && (
        <div className="fixed inset-0 z-50 bg-[var(--overlay-scrim)] backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--panel-base)] rounded-[20px_3px_20px_3px] shadow-[var(--surface-panel-shadow)] max-w-sm w-full p-6 border-[3px] border-[var(--panel-border-outer)] animate-fadeIn text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[var(--accent-crimson)] text-white flex items-center justify-center text-2xl font-black mx-auto shadow-[var(--bevel-btn-secondary)]">
              !
            </div>

            <div>
              <h4 className="text-sm font-black text-[var(--text-main)]">
                Incompatibilidad de Piezas
              </h4>
              <p className="text-xs text-[var(--text-soft)] mt-2 leading-relaxed">
                Esta pieza no se puede combinar con{' '}
                <strong className="text-[var(--text-main)]">"{activeConflict.equippedAsset.name}"</strong>{' '}
                actualmente equipada en tu avatar.
              </p>
              <p className="text-[11px] text-[var(--text-soft)] italic mt-1">
                {activeConflict.rule.reason || 'Colisión visual entre piezas'}
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={handleResolveConflictAndEquip}
                className="w-full tactile-btn-purple py-2.5 text-xs font-extrabold transition-all"
              >
                Reemplazar y equipar nueva pieza
              </button>
              <button
                type="button"
                onClick={() => setActiveConflict(null)}
                className="w-full tactile-btn-dark py-2.5 text-xs font-extrabold transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};