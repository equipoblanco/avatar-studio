import React, { useState, useEffect } from 'react';
import { Category, CatalogAsset } from '../types/catalog';
import { IncompatibilityRule } from '../types/incompatibility';
import { catalogApi } from '../services/catalogApi';
import { adminIncompatibilityApi } from '../services/adminIncompatibilityApi';
import { outfitApi } from '../services/outfitApi';
import { EditorCatalogPanel } from '../components/EditorCatalogPanel';
import {
  ToonixPreviewer,
  EyeStyle,
  MouthStyle,
  BodyPatternType,
} from '../components/ToonixPreviewer';
import {
  AVATAR_BASE_COLORS,
  WII_PATTERNS,
  PatternIconSvg,
} from '../components/WiiStyleComponents';

/**
 * ==========================================================================================
 * DEFINICIONES DE TIPOS Y CONSTANTES
 * ==========================================================================================
 */

export type OfficialCategoryCode =
  | 'cuerpo_base'
  | 'rostro'
  | 'peinado'
  | 'ropa_superior'
  | 'ropa_inferior'
  | 'calzado'
  | 'accesorios';

interface CategoryNavTab {
  id: OfficialCategoryCode;
  label: string;
}

// Pestañas de navegación superior para las 7 categorías oficiales
const CATEGORY_NAV_TABS: CategoryNavTab[] = [
  { id: 'cuerpo_base', label: 'Cuerpo' },
  { id: 'rostro', label: 'Rostro' },
  { id: 'peinado', label: 'Cabello' },
  { id: 'ropa_superior', label: 'Ropa superior' },
  { id: 'ropa_inferior', label: 'Ropa inferior' },
  { id: 'calzado', label: 'Zapatos' },
  { id: 'accesorios', label: 'Accesorios' },
];

// Cosméticos faciales disponibles para la categoría Rostro
export const ROSTRO_COSMETIC_ASSETS: CatalogAsset[] = [
  {
    id: 9001,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Ojos 1',
    spriteUrl: '/cosmetics/ojos_1.png',
    thumbnailUrl: '/cosmetics/ojos_1_thumb.png',
    zIndex: 40,
    tags: ['ojos', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9002,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Ojos 2',
    spriteUrl: '/cosmetics/ojos_2.png',
    thumbnailUrl: '/cosmetics/ojos_2_thumb.png',
    zIndex: 40,
    tags: ['ojos', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9003,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Ojos 3',
    spriteUrl: '/cosmetics/ojos_3.png',
    thumbnailUrl: '/cosmetics/ojos_3_thumb.png',
    zIndex: 40,
    tags: ['ojos', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
];

export interface MangoBodyOption {
  id: string;
  name: string;
  imageUrl: string;
  cardBg: string;
  pillBg: string;
}

export const MANGO_BODY_OPTIONS: MangoBodyOption[] = [
  {
    id: 'mango_maduro',
    name: 'Mango Maduro',
    imageUrl: '/mango_base.png',
    cardBg: 'bg-[#F5F1FF]',
    pillBg: 'bg-[#EAE4FE]',
  },
  {
    id: 'mango_verde',
    name: 'Mango Verde',
    imageUrl: '/mango_verde.png',
    cardBg: 'bg-[#EDF9ED]',
    pillBg: 'bg-[#DCF5DC]',
  },
  {
    id: 'mango_pinton',
    name: 'Mango Pintón',
    imageUrl: '/mango_pinton.png',
    cardBg: 'bg-[#FFF9EC]',
    pillBg: 'bg-[#FEF0D5]',
  },
];

interface AvatarStudioEditorPageProps {
  onNavigateToAdmin?: () => void;
}

/**
 * ==========================================================================================
 * COMPONENTE PRINCIPAL DEL EDITOR DE AVATARES
 * ==========================================================================================
 */
export const AvatarStudioEditorPage: React.FC<AvatarStudioEditorPageProps> = () => {
  // --- ESTADOS GLOBALES ---
  const [categories, setCategories] = useState<Category[]>([]);
  const [incompatibilityRules, setIncompatibilityRules] = useState<IncompatibilityRule[]>([]);
  const [equippedAssets, setEquippedAssets] = useState<Record<string, CatalogAsset | null>>({});

  // --- ESTADOS DE CUERPO BASE (ESTADOS DEL MANGO) ---
  const [selectedBodyId, setSelectedBodyId] = useState<string>('mango_maduro');
  const [skinColor, setSkinColor] = useState<string>('#FFFFFF');
  const [bodyPattern, setBodyPattern] = useState<BodyPatternType>('none');

  const currentBodyOption =
    MANGO_BODY_OPTIONS.find((b) => b.id === selectedBodyId) || MANGO_BODY_OPTIONS[0];

  // --- ESTADOS DE EXPRESIONES FACIALES ---
  // Inicializados en 'none' para que el avatar aparezca sin cara por defecto.
  const [eyesStyle, setEyesStyle] = useState<EyeStyle>('none');
  const [mouthStyle, setMouthStyle] = useState<MouthStyle>('none');

  // --- ESTADOS DE UI ---
  const [activeTab, setActiveTab] = useState<OfficialCategoryCode>('cuerpo_base');
  const [outfitName, setOutfitName] = useState<string>('mi_avatar');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  // --- ESTADOS DE GUARDADO ---
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * useEffect de inicialización:
   * Carga las categorías y las reglas, luego busca el cuerpo base por defecto
   * para equiparlo de inmediato y deja el resto de ranuras en "null" (Ninguno).
   */
  useEffect(() => {
    const initEditor = async () => {
      try {
        setLoading(true);
        const [cats, rules] = await Promise.all([
          catalogApi.getCategories(),
          adminIncompatibilityApi.getRules(),
        ]);
        setCategories(cats);
        setIncompatibilityRules(rules);

        const allAssets = await catalogApi.getCatalogAssets({ availableOnly: true });
        const baseAsset =
          allAssets.find((a) => a.categoryCode === 'cuerpo_base' && a.isDefault) ||
          allAssets.find((a) => a.categoryCode === 'cuerpo_base') ||
          null;

        const initialEquipped: Record<string, CatalogAsset | null> = {
          cuerpo_base: baseAsset,
          rostro: null,       // Representa "Ninguno" en el sistema de capas
          peinado: null,
          ropa_superior: null,
          ropa_inferior: null,
          calzado: null,
          accesorios: null,
        };
        setEquippedAssets(initialEquipped);
      } catch (err) {
        console.error('Error al inicializar editor:', err);
      } finally {
        setLoading(false);
      }
    };
    initEditor();
  }, []);

  /**
   * Equipa un activo del catálogo en su ranura correspondiente.
   */
  const handleEquipAsset = (categoryCode: string, asset: CatalogAsset) => {
    setEquippedAssets((prev) => ({
      ...prev,
      [categoryCode]: asset,
    }));
    setHasUnsavedChanges(true);
    setSaveSuccess(false);
    setFeedbackError(null);
  };

  /**
   * Desequipa un activo (lo pone en "Ninguno").
   */
  const handleUnequipAsset = (categoryCode: string) => {
    const cat = categories.find((c) => c.code === categoryCode);
    if (cat?.isRequired) {
      alert(`La ranura '${cat.name}' es obligatoria para la silueta del avatar.`);
      return;
    }
    setEquippedAssets((prev) => ({
      ...prev,
      [categoryCode]: null,
    }));
    setHasUnsavedChanges(true);
    setSaveSuccess(false);
    setFeedbackError(null);
  };

  /**
   * Aleatoriza el aspecto del avatar.
   * Ahora incluye la opción 'none' para que a veces decida quitar los ojos o la boca.
   */
  const handleRandomize = async () => {
    try {
      const allAssets = await catalogApi.getCatalogAssets({ availableOnly: true });
      const availableHairs = allAssets.filter((a) => a.categoryCode === 'peinado');
      const availableTops = allAssets.filter((a) => a.categoryCode === 'ropa_superior');
      const availableBottoms = allAssets.filter((a) => a.categoryCode === 'ropa_inferior');
      const availableShoes = allAssets.filter((a) => a.categoryCode === 'calzado');
      const availableAccs = allAssets.filter((a) => a.categoryCode === 'accesorios');

      const pickRandom = (arr: CatalogAsset[]) => (arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : null);

      // Seleccionar estado de mango aleatorio
      const randomMango = MANGO_BODY_OPTIONS[Math.floor(Math.random() * MANGO_BODY_OPTIONS.length)];
      setSelectedBodyId(randomMango.id);

      // Desactivar expresiones faciales artificiales (se usan cosméticos png)
      setEyesStyle('none');
      setMouthStyle('none');

      // Cosmético facial aleatorio (ojos disponibles o ninguno)
      const randomRostro =
        Math.random() > 0.3
          ? ROSTRO_COSMETIC_ASSETS[Math.floor(Math.random() * ROSTRO_COSMETIC_ASSETS.length)]
          : null;

      setEquippedAssets((prev) => ({
        ...prev,
        rostro: randomRostro,
        peinado: pickRandom(availableHairs),
        ropa_superior: pickRandom(availableTops),
        ropa_inferior: pickRandom(availableBottoms),
        calzado: pickRandom(availableShoes),
        accesorios: Math.random() > 0.4 ? pickRandom(availableAccs) : null,
      }));
      setHasUnsavedChanges(true);
    } catch (e) {
      console.error(e);
    }
  };

  /**
   * Reinicia el avatar a su estado por defecto (Ninguno en todo excepto cuerpo).
   */
  const handleReset = () => {
    setEquippedAssets((prev) => ({
      cuerpo_base: prev.cuerpo_base,
      rostro: null,
      peinado: null,
      ropa_superior: null,
      ropa_inferior: null,
      calzado: null,
      accesorios: null,
    }));
    setSelectedBodyId('mango_maduro');
    setSkinColor('#FFFFFF');
    setBodyPattern('none');
    setEyesStyle('none');   // Resetea a Ninguno
    setMouthStyle('none');  // Resetea a Ninguno
    setZoomLevel(100);      // Resetea zoom a 100%
    setHasUnsavedChanges(true);
  };

  /**
   * Empaqueta las ranuras equipadas y guarda el Outfit en la base de datos.
   */
  const handleSaveOutfit = async () => {
    try {
      setIsSaving(true);
      setFeedbackError(null);

      const slotsPayload: Record<string, { assetId: number; zIndex?: number }> = {};
      for (const [code, asset] of Object.entries(equippedAssets)) {
        if (asset) {
          slotsPayload[code] = {
            assetId: asset.id,
            zIndex: asset.zIndex,
          };
        }
      }

      await outfitApi.saveOutfit({
        name: outfitName.trim() || 'mi_avatar',
        skinColor: skinColor,
        slots: slotsPayload,
      });

      setSaveSuccess(true);
      setHasUnsavedChanges(false);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err: any) {
      setFeedbackError(err.message || 'Error al persistir el avatar en la base de datos');
    } finally {
      setIsSaving(false);
    }
  };

  // --- TEXTO PRINCIPAL ESTÁTICO DE LA PLATAFORMA ---
  const pageHeadline = 'Hazlo a tu manera.';
  const pageSubtitle = 'Mezcla, prueba y crea un avatar que sea tan único como tú.';

  const activeTabObj = CATEGORY_NAV_TABS.find((t) => t.id === activeTab);
  const activeCategoryName = activeTabObj?.label || 'Cuerpo';

  return (
    <div className="h-full w-full overflow-hidden bg-[#FAF9FD] text-[#252137] flex flex-col px-6 py-4 select-none">
      <div className="w-full max-w-7xl mx-auto h-full flex flex-col gap-4 min-h-0">

        {/* =====================================================================
            ENCABEZADO SUPERIOR
            ===================================================================== */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 shrink-0">
          <div>
            <h1 className="text-3xl font-black text-[#252137] tracking-tight">
              {pageHeadline}
            </h1>
            <p className="text-xs text-stone-500 font-medium mt-1">
              {pageSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORY_NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-[78px] h-[72px] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${isActive
                    ? 'bg-[#7042E7] text-white shadow-md shadow-purple-500/25 border border-purple-600'
                    : 'bg-white border border-[#ECEAF3] text-[#252137] hover:border-purple-300 hover:bg-[#FAF8FF] shadow-xs'
                    }`}
                >
                  <img
                    src={isActive ? `/icons/${tab.id}_white.png` : `/icons/${tab.id}_purple.png`}
                    alt={tab.label}
                    className="w-6 h-6 object-contain pointer-events-none select-none transition-transform"
                  />
                  <span className={`text-[10px] font-bold leading-tight line-clamp-1 ${isActive ? 'text-white' : 'text-[#252137]'}`}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =====================================================================
            CONTENEDOR PRINCIPAL
            ===================================================================== */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

          {/* COLUMNA IZQUIERDA: VISOR DEL AVATAR */}
          <div className="lg:col-span-5 h-full flex flex-col justify-between bg-white border-2 border-[#252137] rounded-3xl p-5 shadow-sm min-h-0 overflow-hidden">
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center relative overflow-hidden py-1">

              <div
                className="relative z-10 w-[340px] h-[340px] max-w-full max-h-full aspect-square flex items-center justify-center transition-transform"
                style={{ transform: `scale(${zoomLevel / 100})` }}
              >
                <ToonixPreviewer
                  baseImageUrl={currentBodyOption.imageUrl}
                  skinColorHex={skinColor}
                  bodyPattern={bodyPattern}
                  eyesStyle={eyesStyle}
                  mouthStyle={mouthStyle}
                  width={340}
                  height={340}
                  showPedestal={false}
                />

                {/* Superposición de prendas equipadas */}
                {Object.values(equippedAssets)
                  .filter(
                    (a): a is CatalogAsset =>
                      a !== null &&
                      a.categoryCode !== 'cuerpo_base' &&
                      !(a.categoryCode === 'rostro' && a.isDefault)
                  )
                  .sort((a, b) => a.zIndex - b.zIndex)
                  .map((item) => (
                    <img
                      key={item.id}
                      src={item.spriteUrl}
                      alt={item.name}
                      style={{ zIndex: item.zIndex }}
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
                    />
                  ))}
              </div>
            </div>

            {/* Controles del visor (Aleatorio, Zoom, Reset) */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E5E3ED]/60 shrink-0">
              <button
                type="button"
                onClick={handleRandomize}
                className="border border-[#E5E3ED] bg-white rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#252137] flex items-center gap-1.5 hover:bg-stone-50 shadow-2xs transition-all active:scale-95"
              >
                <span>🎲</span>
                <span>Aleatorio</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-bold text-stone-600 bg-stone-50 px-2.5 py-1 rounded-xl border border-[#E5E3ED]">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(70, z - 10))}
                  className="hover:text-stone-900 px-1 font-bold text-sm"
                  title="Alejar"
                >
                  −
                </button>
                <span className="min-w-[40px] text-center font-mono">{zoomLevel}%</span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(180, z + 10))}
                  className="hover:text-stone-900 px-1 font-bold text-sm"
                  title="Acercar"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleReset}
                title="Reiniciar avatar al estado base"
                className="border border-[#E5E3ED] bg-white w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-[#252137] hover:bg-stone-50 shadow-2xs transition-all active:scale-95"
              >
                ↺
              </button>
            </div>

            {/* Nombre y Botón Guardar */}
            <div className="mt-3 pt-3 border-t border-[#E5E3ED] space-y-2 shrink-0">
              <div className="flex justify-between items-center text-[11px] font-bold text-stone-600">
                <span>Nombre de tu avatar</span>
                <span className="text-stone-400 font-mono">{outfitName.length} / 24</span>
              </div>

              <input
                type="text"
                maxLength={24}
                value={outfitName}
                onChange={(e) => {
                  setOutfitName(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="w-full bg-[#FBFBFE] border border-[#E5E3ED] rounded-xl px-4 py-2 text-xs font-semibold text-[#252137] outline-none focus:border-[#7446E8] focus:ring-2 focus:ring-[#7446E8]/20 transition-all shadow-inner"
              />

              <div className="flex items-center justify-between pt-0.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <span
                    className={`w-2 h-2 rounded-full ${hasUnsavedChanges ? 'bg-[#7446E8] animate-pulse' : 'bg-emerald-500'
                      }`}
                  />
                  <span className={hasUnsavedChanges ? 'text-[#7446E8]' : 'text-emerald-700'}>
                    {hasUnsavedChanges ? 'Cambios sin guardar' : 'Guardado'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSaveOutfit}
                  disabled={isSaving}
                  className="bg-[#7446E8] hover:bg-[#6335D7] text-white font-bold rounded-xl px-6 py-2.5 text-xs shadow-md shadow-[#7446E8]/30 transition-all active:scale-95 disabled:opacity-60 flex items-center gap-1.5"
                >
                  {isSaving ? (
                    <span>Guardando...</span>
                  ) : (
                    <>
                      <span>✓</span>
                      <span>Guardar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: PANEL DE SELECCIÓN */}
          <div className="lg:col-span-7 h-full flex flex-col bg-white border-2 border-[#252137] rounded-3xl p-6 shadow-sm min-h-0 overflow-hidden">
            <div className="pb-3 border-b border-[#E5E3ED] shrink-0">
              <h2 className="text-xl font-black text-[#252137]">
                {activeCategoryName}
              </h2>
              {activeTab === 'cuerpo_base' && (
                <p className="text-xs text-stone-500 font-medium mt-0.5">
                  Selecciona el estado del mango
                </p>
              )}
              {activeTab === 'rostro' && (
                <p className="text-xs text-stone-500 font-medium mt-0.5">
                  Selecciona la expresión de tu avatar
                </p>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto py-3 pr-1 scrollbar-thin scrollbar-thumb-stone-200">

              {/* =========================================================
                  VISTA 1: ROSTRO (COSMÉTICOS FACIALES)
                  ========================================================= */}
              {activeTab === 'rostro' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* Opción 1: Ninguno */}
                    <button
                      type="button"
                      onClick={() => handleUnequipAsset('rostro')}
                      title="Ninguno / Sin rostro"
                      className={`p-3 rounded-2xl flex flex-col items-center justify-between transition-all cursor-pointer relative aspect-square ${
                        equippedAssets.rostro === null || equippedAssets.rostro === undefined
                          ? 'bg-[#EEE7FF] border-2 border-[#7446E8] shadow-xs'
                          : 'bg-[#F7F6FB] border border-[#DEDCE7] hover:border-purple-300'
                      }`}
                    >
                      {(equippedAssets.rostro === null || equippedAssets.rostro === undefined) && (
                        <div className="w-5 h-5 rounded-full bg-[#7446E8] text-white text-[10px] font-black flex items-center justify-center absolute top-2 right-2 shadow-xs">
                          ✓
                        </div>
                      )}

                      <div className="w-full flex-1 flex items-center justify-center text-stone-400">
                        <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <circle cx="12" cy="12" r="9" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </div>

                      <span className="text-[11px] font-bold text-[#252137] text-center line-clamp-1">
                        Ninguno
                      </span>
                    </button>

                    {/* Cosméticos faciales (Ojos) */}
                    {ROSTRO_COSMETIC_ASSETS.map((asset) => {
                      const isEquipped = equippedAssets.rostro?.id === asset.id;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => handleEquipAsset('rostro', asset)}
                          title={asset.name}
                          className={`p-3 rounded-2xl flex flex-col items-center justify-between transition-all cursor-pointer relative aspect-square ${
                            isEquipped
                              ? 'bg-[#EEE7FF] border-2 border-[#7446E8] shadow-xs'
                              : 'bg-[#F7F6FB] border border-[#DEDCE7] hover:border-purple-300'
                          }`}
                        >
                          {isEquipped && (
                            <div className="w-5 h-5 rounded-full bg-[#7446E8] text-white text-[10px] font-black flex items-center justify-center absolute top-2 right-2 shadow-xs">
                              ✓
                            </div>
                          )}

                          <div className="w-full flex-1 flex items-center justify-center p-1">
                            <img
                              src={asset.thumbnailUrl || asset.spriteUrl}
                              alt={asset.name}
                              className="max-h-16 max-w-16 object-contain filter drop-shadow-2xs select-none"
                              draggable={false}
                            />
                          </div>

                          <span className="text-[11px] font-bold text-[#252137] text-center line-clamp-1 w-full mt-1">
                            {asset.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* =========================================================
                  VISTA 2: CUERPO BASE (ESTADOS DEL MANGO)
                  ========================================================= */}
              {activeTab === 'cuerpo_base' && (
                <div className="grid grid-cols-3 gap-4 h-full max-h-[380px] pt-1">
                  {MANGO_BODY_OPTIONS.map((mango) => {
                    const isSelected = selectedBodyId === mango.id;
                    return (
                      <div
                        key={mango.id}
                        onClick={() => {
                          setSelectedBodyId(mango.id);
                          setHasUnsavedChanges(true);
                        }}
                        className={`relative rounded-3xl p-4 flex flex-col justify-between items-center cursor-pointer transition-all duration-200 select-none ${mango.cardBg} ${
                          isSelected
                            ? 'border-2 border-[#7446E8] shadow-xs'
                            : 'border-2 border-transparent hover:border-stone-300'
                        }`}
                      >
                        {/* Indicador de Selección con Checkmark */}
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#7446E8] text-white flex items-center justify-center text-[10px] font-black absolute top-3.5 right-3.5 shadow-xs">
                            ✓
                          </div>
                        )}

                        {/* Imagen del Mango */}
                        <div className="flex-1 w-full flex items-center justify-center py-2 min-h-[200px]">
                          <img
                            src={mango.imageUrl}
                            alt={mango.name}
                            className="max-h-[220px] w-auto object-contain pointer-events-none drop-shadow-sm select-none transition-transform hover:scale-105"
                          />
                        </div>

                        {/* Etiqueta / Botón Píldora */}
                        <div
                          className={`w-full py-2.5 px-3 rounded-2xl text-center text-xs font-black tracking-tight text-[#252137] ${mango.pillBg} shadow-2xs`}
                        >
                          {mango.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* =========================================================
                  VISTA 3: PRENDAS Y ACCESORIOS (CATÁLOGO DINÁMICO)
                  ========================================================= */}
              {(activeTab === 'peinado' ||
                activeTab === 'ropa_superior' ||
                activeTab === 'ropa_inferior' ||
                activeTab === 'calzado' ||
                activeTab === 'accesorios') && (
                  <EditorCatalogPanel
                    categories={categories}
                    currentCategoryCode={activeTab}
                    equippedAssets={equippedAssets}
                    incompatibilityRules={incompatibilityRules}
                    onEquipAsset={handleEquipAsset}
                    onUnequipAsset={handleUnequipAsset}
                    userId={1}
                  />
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};