import React from 'react';
import { OutfitResponseDto } from '../types/outfit';

interface SavedOutfitsModalProps {
  isOpen: boolean;
  onClose: () => void;
  outfits: OutfitResponseDto[];
  onSelectOutfit: (outfit: OutfitResponseDto) => void;
  onDeleteOutfit: (outfitId: number) => Promise<void>;
  currentOutfitName?: string;
}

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white border-2 border-[#252137] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado del Modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E3ED] bg-[#FAF9FD]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EEE7FF] text-[#7446E8] flex items-center justify-center text-xl shadow-xs border border-purple-200">
              📁
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-[#252137] tracking-tight">
                  Guardarropa de Outfits
                </h2>
                <span className="bg-[#7446E8] text-white text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-2xs">
                  {outfits.length} {outfits.length === 1 ? 'outfit' : 'outfits'}
                </span>
              </div>
              <p className="text-xs text-stone-500 font-medium">
                Múltiples combinaciones guardadas en tu cuenta (HU-02 / Relación 1:N)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 font-bold flex items-center justify-center transition-all cursor-pointer"
            title="Cerrar ventana"
          >
            ✕
          </button>
        </div>

        {/* Contenido / Lista de Outfits */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-stone-200">
          {outfits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-stone-400">
              <div className="w-20 h-20 rounded-3xl bg-stone-100 flex items-center justify-center text-4xl mb-3 shadow-inner">
                📁
              </div>
              <h3 className="text-base font-black text-stone-700 mb-1">
                Aún no tienes outfits guardados
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mb-4">
                Personaliza a tu Mango con diferentes ropas, peinados o expresiones y pulsa el botón{' '}
                <span className="font-bold text-[#7446E8]">"Guardar"</span> para crear tu primera combinación.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {outfits.map((outfit) => {
                const manifest = outfit.manifest;
                const snapshot = manifest?.metadata?.equippedAssetsSnapshot || {};
                const bodyId = manifest?.bodyId || 'mango_maduro';
                const hasHair = Boolean(snapshot['peinado'] || manifest?.slots?.['peinado']);

                // Determinar imagen del cuerpo base del outfit
                let baseBodyUrl = '/mango_base.png';
                if (bodyId === 'mango_verde') {
                  baseBodyUrl = hasHair ? '/mango_verde_bald.png' : '/mango_verde.png';
                } else if (bodyId === 'mango_pinton') {
                  baseBodyUrl = hasHair ? '/mango_pinton_bald.png' : '/mango_pinton.png';
                } else {
                  baseBodyUrl = hasHair ? '/mango_base_bald.png' : '/mango_base.png';
                }

                // Extraer piezas equipadas ordenadas por zIndex
                const layers = Object.values(snapshot).filter(
                  (item): item is NonNullable<typeof item> =>
                    item !== null && item !== undefined && item.categoryCode !== 'cuerpo_base'
                );
                layers.sort((a, b) => a.zIndex - b.zIndex);

                return (
                  <div
                    key={outfit.id}
                    className="group bg-white border-2 border-[#E5E3ED] hover:border-[#7446E8] rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-2xs hover:shadow-md transition-all relative overflow-hidden"
                  >
                    {/* Fila Superior: Nombre y Botón Eliminar */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4
                          className="text-sm font-black text-[#252137] tracking-tight truncate group-hover:text-[#7446E8] transition-colors"
                          title={outfit.name}
                        >
                          {outfit.name}
                        </h4>
                        <span className="text-[10px] font-bold text-stone-400">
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
                        className="text-stone-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        title="Eliminar este outfit"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>

                    {/* Centro: Vista previa del avatar vestido en sí */}
                    <div className="flex items-center gap-3">
                      <div className="relative w-24 h-24 rounded-2xl bg-[#F8F7FC] border border-[#E5E3ED] flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                        {/* Mango Base */}
                        <img
                          src={baseBodyUrl}
                          alt="Mango Base"
                          className="w-full h-full object-contain pointer-events-none select-none drop-shadow-2xs"
                        />

                        {/* Capas superpuestas */}
                        {layers.map((layer) => (
                          <img
                            key={layer.id}
                            src={layer.spriteUrl}
                            alt={layer.name}
                            style={{ zIndex: layer.zIndex }}
                            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
                          />
                        ))}
                      </div>

                      {/* Resumen de piezas equipadas */}
                      <div className="flex-1 min-w-0 text-[11px] space-y-1">
                        <div className="text-stone-500 font-semibold truncate">
                          🥭 {bodyId.replace('_', ' ')}
                        </div>
                        {snapshot['peinado'] && (
                          <div className="text-stone-600 font-medium truncate">
                            💇 {snapshot['peinado'].name}
                          </div>
                        )}
                        {snapshot['rostro'] && (
                          <div className="text-stone-600 font-medium truncate">
                            👁 {snapshot['rostro'].name}
                          </div>
                        )}
                        {snapshot['boca'] && (
                          <div className="text-stone-600 font-medium truncate">
                            👄 {snapshot['boca'].name}
                          </div>
                        )}
                        {snapshot['ropa_superior'] && (
                          <div className="text-stone-600 font-medium truncate">
                            👕 {snapshot['ropa_superior'].name}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Botón Acción: Cargar Outfit */}
                    <button
                      type="button"
                      onClick={() => onSelectOutfit(outfit)}
                      className="w-full bg-[#7446E8] hover:bg-[#6335D7] text-white text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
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

        {/* Pie del modal */}
        <div className="px-6 py-3 border-t border-[#E5E3ED] bg-[#FAF9FD] flex justify-between items-center text-xs text-stone-500">
          <span>Relación 1:N activa en MySQL (Columna nativa JSON)</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-white border border-[#E5E3ED] text-stone-700 font-bold rounded-xl hover:bg-stone-50 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
