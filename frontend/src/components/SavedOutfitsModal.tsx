import React from 'react';
import { OutfitResponseDto } from '../types/outfit';
import { CatalogAsset } from '../types/catalog';
import { ToonixPreviewer } from './ToonixPreviewer';

interface SavedOutfitsModalProps {
  isOpen: boolean;
  onClose: () => void;
  outfits: OutfitResponseDto[];
  onSelectOutfit: (outfit: OutfitResponseDto) => void;
  onDeleteOutfit: (outfitId: number) => Promise<void>;
  currentOutfitName?: string;
}

// Catálogo de referencia para reconstruir piezas en miniaturas de outfits
const KNOWN_COSMETIC_ASSETS: CatalogAsset[] = [
  // Ojos (Rostro)
  { id: 9001, categoryId: 4, categoryCode: 'rostro', categoryName: 'Rostro', name: 'Ojos 1', spriteUrl: '/cosmetics/Rostro/ojos/ojos_1.png', thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_1_thumb.png', zIndex: 40, tags: ['ojos'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9002, categoryId: 4, categoryCode: 'rostro', categoryName: 'Rostro', name: 'Ojos 2', spriteUrl: '/cosmetics/Rostro/ojos/ojos_2.png', thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_2_thumb.png', zIndex: 40, tags: ['ojos'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9003, categoryId: 4, categoryCode: 'rostro', categoryName: 'Rostro', name: 'Ojos 3', spriteUrl: '/cosmetics/Rostro/ojos/ojos_3.png', thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_3_thumb.png', zIndex: 40, tags: ['ojos'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9004, categoryId: 4, categoryCode: 'rostro', categoryName: 'Rostro', name: 'Ojos 4', spriteUrl: '/cosmetics/Rostro/ojos/ojos_4.png', thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_4_thumb.png', zIndex: 40, tags: ['ojos'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9005, categoryId: 4, categoryCode: 'rostro', categoryName: 'Rostro', name: 'Ojos 5', spriteUrl: '/cosmetics/Rostro/ojos/ojos_5.png', thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_5_thumb.png', zIndex: 40, tags: ['ojos'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9006, categoryId: 4, categoryCode: 'rostro', categoryName: 'Rostro', name: 'Ojos 6', spriteUrl: '/cosmetics/Rostro/ojos/ojos_6.png', thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_6_thumb.png', zIndex: 40, tags: ['ojos'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },

  // Bocas (Rostro)
  { id: 9101, categoryId: 4, categoryCode: 'boca', categoryName: 'Boca', name: 'Boca 1', spriteUrl: '/cosmetics/Rostro/bocas/boca_1.png', thumbnailUrl: '/cosmetics/Rostro/bocas/boca_1_thumb.png', zIndex: 41, tags: ['boca'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9102, categoryId: 4, categoryCode: 'boca', categoryName: 'Boca', name: 'Boca 2', spriteUrl: '/cosmetics/Rostro/bocas/boca_2.png', thumbnailUrl: '/cosmetics/Rostro/bocas/boca_2_thumb.png', zIndex: 41, tags: ['boca'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9103, categoryId: 4, categoryCode: 'boca', categoryName: 'Boca', name: 'Boca 3', spriteUrl: '/cosmetics/Rostro/bocas/boca_3.png', thumbnailUrl: '/cosmetics/Rostro/bocas/boca_3_thumb.png', zIndex: 41, tags: ['boca'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9104, categoryId: 4, categoryCode: 'boca', categoryName: 'Boca', name: 'Boca 4', spriteUrl: '/cosmetics/Rostro/bocas/boca_4.png', thumbnailUrl: '/cosmetics/Rostro/bocas/boca_4_thumb.png', zIndex: 41, tags: ['boca'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9105, categoryId: 4, categoryCode: 'boca', categoryName: 'Boca', name: 'Boca 5', spriteUrl: '/cosmetics/Rostro/bocas/boca_5.png', thumbnailUrl: '/cosmetics/Rostro/bocas/boca_5_thumb.png', zIndex: 41, tags: ['boca'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9106, categoryId: 4, categoryCode: 'boca', categoryName: 'Boca', name: 'Boca 6', spriteUrl: '/cosmetics/Rostro/bocas/boca_6.png', thumbnailUrl: '/cosmetics/Rostro/bocas/boca_6_thumb.png', zIndex: 41, tags: ['boca'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },

  // Cabello (Peinado)
  { id: 9201, categoryId: 7, categoryCode: 'peinado', categoryName: 'Cabello', name: 'Cabello 1', spriteUrl: '/cosmetics/cabello/cabello_1.png', thumbnailUrl: '/cosmetics/cabello/cabello_1_thumb.png', zIndex: 50, tags: ['cabello'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9202, categoryId: 7, categoryCode: 'peinado', categoryName: 'Cabello', name: 'Cabello 2', spriteUrl: '/cosmetics/cabello/cabello_2.png', thumbnailUrl: '/cosmetics/cabello/cabello_2_thumb.png', zIndex: 50, tags: ['cabello'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9203, categoryId: 7, categoryCode: 'peinado', categoryName: 'Cabello', name: 'Cabello 3', spriteUrl: '/cosmetics/cabello/cabello_3.png', thumbnailUrl: '/cosmetics/cabello/cabello_3_thumb.png', zIndex: 50, tags: ['cabello'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9204, categoryId: 7, categoryCode: 'peinado', categoryName: 'Cabello', name: 'Cabello 4', spriteUrl: '/cosmetics/cabello/cabello_4.png', thumbnailUrl: '/cosmetics/cabello/cabello_4_thumb.png', zIndex: 50, tags: ['cabello'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },

  // Ropa Superior
  { id: 9301, categoryId: 5, categoryCode: 'ropa_superior', categoryName: 'Ropa superior', name: 'Camisa 1', spriteUrl: '/cosmetics/ropa_superior/camisa1.png', thumbnailUrl: '/cosmetics/ropa_superior/camisa1_thumb.png', zIndex: 30, tags: ['camisa', '1'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9302, categoryId: 5, categoryCode: 'ropa_superior', categoryName: 'Ropa superior', name: 'Camisa 2', spriteUrl: '/cosmetics/ropa_superior/camisa2.png', thumbnailUrl: '/cosmetics/ropa_superior/camisa2_thumb.png', zIndex: 30, tags: ['camisa', '2'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9303, categoryId: 5, categoryCode: 'ropa_superior', categoryName: 'Ropa superior', name: 'Camisa 3', spriteUrl: '/cosmetics/ropa_superior/camisa3.png', thumbnailUrl: '/cosmetics/ropa_superior/camisa3_thumb.png', zIndex: 30, tags: ['camisa', '3'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9304, categoryId: 5, categoryCode: 'ropa_superior', categoryName: 'Ropa superior', name: 'Camisa 4', spriteUrl: '/cosmetics/ropa_superior/camisa4.png', thumbnailUrl: '/cosmetics/ropa_superior/camisa4_thumb.png', zIndex: 30, tags: ['camisa', '4'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },

  // Ropa Inferior
  { id: 9501, categoryId: 3, categoryCode: 'ropa_inferior', categoryName: 'Ropa inferior', name: 'Pantalón Negro Clásico', spriteUrl: '/cosmetics/ropa_inferior/ropa_inf1.png', thumbnailUrl: '/cosmetics/ropa_inferior/ropa_inf1_thumb.png', zIndex: 20, tags: ['pantalon', 'negro'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9502, categoryId: 3, categoryCode: 'ropa_inferior', categoryName: 'Ropa inferior', name: 'Bermuda Mostaza', spriteUrl: '/cosmetics/ropa_inferior/ropa_inf2.png', thumbnailUrl: '/cosmetics/ropa_inferior/ropa_inf2_thumb.png', zIndex: 20, tags: ['bermuda', 'mostaza'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9503, categoryId: 3, categoryCode: 'ropa_inferior', categoryName: 'Ropa inferior', name: 'Short Gris Claro', spriteUrl: '/cosmetics/ropa_inferior/ropa_inf3.png', thumbnailUrl: '/cosmetics/ropa_inferior/ropa_inf3_thumb.png', zIndex: 20, tags: ['short', 'gris'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9504, categoryId: 3, categoryCode: 'ropa_inferior', categoryName: 'Ropa inferior', name: 'Short Rosa', spriteUrl: '/cosmetics/ropa_inferior/ropa_inf4.png', thumbnailUrl: '/cosmetics/ropa_inferior/ropa_inf4_thumb.png', zIndex: 20, tags: ['short', 'rosa'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },

  // Calzado / Zapatos
  { id: 9401, categoryId: 2, categoryCode: 'calzado', categoryName: 'Zapatos', name: 'Zapatos Negros Urbanos', spriteUrl: '/cosmetics/zapatos/zapatos_1.png', thumbnailUrl: '/cosmetics/zapatos/zapatos_1_thumb.png', zIndex: 15, tags: ['zapatos', 'negro'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
  { id: 9402, categoryId: 2, categoryCode: 'calzado', categoryName: 'Zapatos', name: 'Zapatos Guinda Urbanos', spriteUrl: '/cosmetics/zapatos/zapatos_2.png', thumbnailUrl: '/cosmetics/zapatos/zapatos_2_thumb.png', zIndex: 15, tags: ['zapatos', 'guinda'], isDefault: false, supportsTint: false, isEquipable: true, acquisitionType: 'UNLOCKED' },
];

export const SavedOutfitsModal: React.FC<SavedOutfitsModalProps> = ({
  isOpen,
  onClose,
  outfits,
  onSelectOutfit,
  onDeleteOutfit,
}) => {
  if (!isOpen) return null;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay-scrim)] backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="platform-skin w-full max-w-4xl max-h-[88vh] bg-[var(--panel-base)] border-[3px] border-[var(--panel-border-outer)] rounded-[20px_3px_20px_3px] shadow-[var(--surface-panel-shadow)] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado del Modal: Sólo el título y contador */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--panel-border-faint)] bg-[var(--panel-card-bg)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[14px_3px_14px_3px] bg-[var(--primary-soft)] text-[var(--primary-border)] flex items-center justify-center text-xl shadow-[var(--bevel-btn-secondary)] border border-[var(--panel-border-soft)]">
              📁
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-[var(--text-main)] tracking-tight">
                Guardarropa de Outfits
              </h2>
              <span className="bg-[var(--primary-mid)] text-white text-[11px] font-black px-2.5 py-0.5 rounded-[10px_2px_10px_2px] shadow-[var(--bevel-btn-secondary)]">
                {outfits.length} {outfits.length === 1 ? 'outfit' : 'outfits'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="icon-close-x-btn"
            title="Cerrar ventana"
          >
            ✕
          </button>
        </div>

        {/* Contenido / Lista de Outfits */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 scrollbar-thin">
          {outfits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-[var(--text-dim)]">
              <div className="w-20 h-20 rounded-[20px_3px_20px_3px] bg-[var(--panel-inset-bg)] flex items-center justify-center text-4xl mb-3 shadow-[var(--bevel-inset)]">
                📁
              </div>
              <h3 className="text-base font-black text-[var(--text-soft)] mb-1">
                Aún no tienes outfits guardados
              </h3>
              <p className="text-xs text-[var(--text-soft)] max-w-sm mb-4">
                Personaliza a tu Mango con diferentes cosméticos, peinados o expresiones y pulsa el botón{' '}
                <span className="font-bold text-[var(--primary-border)]">"Guardar"</span> para crear tu primera combinación.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {outfits.map((outfit) => {
                const manifest = outfit.manifest;
                const snapshot = (manifest?.metadata?.equippedAssetsSnapshot || {}) as Record<string, CatalogAsset | null>;

                // Reconstruir mapa de todos los activos equipados (cross-checking snapshot y slots)
                const resolvedMap: Record<string, CatalogAsset> = {};

                // 1. Activos registrados en snapshot
                for (const [key, item] of Object.entries(snapshot)) {
                  if (item && item.categoryCode !== 'cuerpo_base') {
                    resolvedMap[key] = item;
                  }
                }

                // 2. Cross-check con manifest.slots para recuperar piezas que falten
                if (manifest?.slots) {
                  for (const [slotKey, slotData] of Object.entries(manifest.slots)) {
                    if (!slotData?.assetId || slotKey === 'cuerpo_base') continue;
                    if (!resolvedMap[slotKey]) {
                      const found = KNOWN_COSMETIC_ASSETS.find((a) => a.id === slotData.assetId);
                      if (found) {
                        resolvedMap[slotKey] = found;
                      }
                    }
                  }
                }

                const bodyId = manifest?.bodyId || 'mango_maduro';
                const hasHair = Boolean(resolvedMap['peinado'] || manifest?.slots?.['peinado']);

                // Determinar imagen del cuerpo base del mango (con o sin tallo para que encaje el cabello)
                let baseBodyUrl = '/mango_base.png';
                if (bodyId === 'mango_verde') {
                  baseBodyUrl = hasHair ? '/mango_verde_bald.png' : '/mango_verde.png';
                } else if (bodyId === 'mango_pinton') {
                  baseBodyUrl = hasHair ? '/mango_pinton_bald.png' : '/mango_pinton.png';
                } else {
                  baseBodyUrl = hasHair ? '/mango_base_bald.png' : '/mango_base.png';
                }

                // Extraer todas las capas equipadas ordenadas por zIndex para el renderizado
                const layers = Object.values(resolvedMap).filter(
                  (item): item is CatalogAsset =>
                    item !== null && item !== undefined && item.categoryCode !== 'cuerpo_base'
                );
                layers.sort((a, b) => a.zIndex - b.zIndex);

                return (
                  <div
                    key={outfit.id}
                    className="group bg-[var(--panel-card-bg)] border-[3px] border-[var(--panel-border-soft)] hover:border-[var(--primary-border)] rounded-[20px_3px_20px_3px] p-4 flex flex-col justify-between gap-3 shadow-[var(--bevel-btn-secondary)] hover:brightness-110 transition-all relative overflow-hidden"
                  >
                    {/* Fila Superior: Nombre y Botón Eliminar */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4
                          className="text-sm font-black text-[var(--text-main)] tracking-tight truncate group-hover:text-[var(--primary-border)] transition-colors"
                          title={outfit.name}
                        >
                          {outfit.name}
                        </h4>
                        <span className="text-[10px] font-bold text-[var(--text-dim)]">
                          {formatDate(outfit.createdAt)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (window.confirm(`¿Deseas eliminar el outfit "${outfit.name}"?`)) {
                            await onDeleteOutfit(outfit.id);
                          }
                        }}
                        className="text-[var(--text-dim)] hover:text-[var(--accent-crimson)] p-1.5 rounded-[10px_2px_10px_2px] hover:bg-[var(--accent-crimson-soft)] transition-colors cursor-pointer"
                        title="Eliminar este outfit"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>

                    {/* Centro: Vista previa fiel del avatar con TODOS los cosméticos aplicados */}
                    <div className="flex items-center gap-3">
                      <div className="relative w-24 h-24 rounded-[14px_3px_14px_3px] bg-[var(--panel-inset-bg)] border border-[var(--panel-border-soft)] flex items-center justify-center overflow-hidden shrink-0 shadow-[var(--bevel-inset)]">
                        {/* Base del Mango con soporte para rasgos procedurales */}
                        <ToonixPreviewer
                          baseImageUrl={baseBodyUrl}
                          skinColorHex={manifest?.skinColor || '#FFFFFF'}
                          eyesStyle={(manifest?.eyesStyle as any) || 'none'}
                          mouthStyle={(manifest?.mouthStyle as any) || 'none'}
                          width={96}
                          height={96}
                          showPedestal={false}
                        />

                        {/* Capas superpuestas de todos los cosméticos: cabello, ojos, boca, ropa, accesorios */}
                        {layers.map((layer) => (
                          <img
                            key={layer.id || layer.name}
                            src={layer.spriteUrl}
                            alt={layer.name}
                            style={{ zIndex: layer.zIndex }}
                            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
                          />
                        ))}
                      </div>

                      {/* Resumen detallado de todos los cosméticos aplicados */}
                      <div className="flex-1 min-w-0 text-[11px] space-y-1">
                        <div className="text-[var(--text-soft)] font-bold truncate">
                          🥭 {bodyId.replace('_', ' ')}
                        </div>
                        {resolvedMap['peinado'] && (
                          <div className="text-[var(--text-soft)] font-medium truncate">
                            💇 {resolvedMap['peinado'].name}
                          </div>
                        )}
                        {resolvedMap['rostro'] && (
                          <div className="text-[var(--text-soft)] font-medium truncate">
                            👁 {resolvedMap['rostro'].name}
                          </div>
                        )}
                        {manifest?.eyesStyle && manifest.eyesStyle !== 'none' && !resolvedMap['rostro'] && (
                          <div className="text-[var(--text-soft)] font-medium truncate">
                            👁 Ojos: {manifest.eyesStyle}
                          </div>
                        )}
                        {resolvedMap['boca'] && (
                          <div className="text-[var(--text-soft)] font-medium truncate">
                            👄 {resolvedMap['boca'].name}
                          </div>
                        )}
                        {manifest?.mouthStyle && manifest.mouthStyle !== 'none' && !resolvedMap['boca'] && (
                          <div className="text-[var(--text-soft)] font-medium truncate">
                            👄 Boca: {manifest.mouthStyle}
                          </div>
                        )}
                        {resolvedMap['ropa_superior'] && (
                          <div className="text-[var(--text-soft)] font-medium truncate">
                            👕 {resolvedMap['ropa_superior'].name}
                          </div>
                        )}
                        {resolvedMap['accesorios'] && (
                          <div className="text-[var(--text-soft)] font-medium truncate">
                            👓 {resolvedMap['accesorios'].name}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Botón Acción: Cargar Outfit */}
                    <button
                      type="button"
                      onClick={() => onSelectOutfit(outfit)}
                      className="w-full tactile-btn-purple text-xs font-bold py-2 px-3 transition-all cursor-pointer"
                    >
                      <span>⚡</span>
                      <span>Cargar Outfit</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pie del modal: Limpio, sólo botón Cerrar */}
        <div className="px-6 py-3 border-t border-[var(--panel-border-faint)] bg-[var(--panel-card-bg)] flex justify-end items-center">
          <button
            type="button"
            onClick={onClose}
            className="tactile-btn-dark px-4 py-2 text-xs font-bold cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
