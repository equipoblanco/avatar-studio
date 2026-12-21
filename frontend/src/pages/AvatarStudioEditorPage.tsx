import React, { useState, useEffect } from 'react';
import { Category, CatalogAsset } from '../types/catalog';
import { IncompatibilityRule } from '../types/incompatibility';
import { catalogApi } from '../services/catalogApi';
import { adminIncompatibilityApi } from '../services/adminIncompatibilityApi';
import { outfitApi } from '../services/outfitApi';
import { OutfitResponseDto } from '../types/outfit';
import { SavedOutfitsModal } from '../components/SavedOutfitsModal';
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

// Cosméticos faciales disponibles para la categoría Rostro: Ojos
export const ROSTRO_EYE_ASSETS: CatalogAsset[] = [
  {
    id: 9001,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Ojos 1',
    spriteUrl: '/cosmetics/Rostro/ojos/ojos_1.png',
    thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_1_thumb.png',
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
    spriteUrl: '/cosmetics/Rostro/ojos/ojos_2.png',
    thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_2_thumb.png',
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
    spriteUrl: '/cosmetics/Rostro/ojos/ojos_3.png',
    thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_3_thumb.png',
    zIndex: 40,
    tags: ['ojos', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9004,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Ojos 4',
    spriteUrl: '/cosmetics/Rostro/ojos/ojos_4.png',
    thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_4_thumb.png',
    zIndex: 40,
    tags: ['ojos', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9005,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Ojos 5',
    spriteUrl: '/cosmetics/Rostro/ojos/ojos_5.png',
    thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_5_thumb.png',
    zIndex: 40,
    tags: ['ojos', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9006,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Ojos 6',
    spriteUrl: '/cosmetics/Rostro/ojos/ojos_6.png',
    thumbnailUrl: '/cosmetics/Rostro/ojos/ojos_6_thumb.png',
    zIndex: 40,
    tags: ['ojos', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
];

// Cosméticos faciales disponibles para la categoría Rostro: Bocas
export const ROSTRO_MOUTH_ASSETS: CatalogAsset[] = [
  {
    id: 9101,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Boca 1',
    spriteUrl: '/cosmetics/Rostro/bocas/boca_1.png',
    thumbnailUrl: '/cosmetics/Rostro/bocas/boca_1_thumb.png',
    zIndex: 41,
    tags: ['boca', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9102,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Boca 2',
    spriteUrl: '/cosmetics/Rostro/bocas/boca_2.png',
    thumbnailUrl: '/cosmetics/Rostro/bocas/boca_2_thumb.png',
    zIndex: 41,
    tags: ['boca', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9103,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Boca 3',
    spriteUrl: '/cosmetics/Rostro/bocas/boca_3.png',
    thumbnailUrl: '/cosmetics/Rostro/bocas/boca_3_thumb.png',
    zIndex: 41,
    tags: ['boca', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9104,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Boca 4',
    spriteUrl: '/cosmetics/Rostro/bocas/boca_4.png',
    thumbnailUrl: '/cosmetics/Rostro/bocas/boca_4_thumb.png',
    zIndex: 41,
    tags: ['boca', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9105,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Boca 5',
    spriteUrl: '/cosmetics/Rostro/bocas/boca_5.png',
    thumbnailUrl: '/cosmetics/Rostro/bocas/boca_5_thumb.png',
    zIndex: 41,
    tags: ['boca', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9106,
    categoryId: 4,
    categoryCode: 'rostro',
    categoryName: 'Rostro',
    name: 'Boca 6',
    spriteUrl: '/cosmetics/Rostro/bocas/boca_6.png',
    thumbnailUrl: '/cosmetics/Rostro/bocas/boca_6_thumb.png',
    zIndex: 41,
    tags: ['boca', 'rostro'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
];

export const ROSTRO_COSMETIC_ASSETS = ROSTRO_EYE_ASSETS;

// â”€â”€â”€ Cosméticos de Cabello (locales) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const CABELLO_ASSETS: CatalogAsset[] = [
  {
    id: 9201,
    categoryId: 7,
    categoryCode: 'peinado',
    categoryName: 'Cabello',
    name: 'Cabello 1',
    spriteUrl: '/cosmetics/cabello/cabello_1.png',
    thumbnailUrl: '/cosmetics/cabello/cabello_1_thumb.png',
    zIndex: 50,
    tags: ['cabello'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9202,
    categoryId: 7,
    categoryCode: 'peinado',
    categoryName: 'Cabello',
    name: 'Cabello 2',
    spriteUrl: '/cosmetics/cabello/cabello_2.png',
    thumbnailUrl: '/cosmetics/cabello/cabello_2_thumb.png',
    zIndex: 50,
    tags: ['cabello'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9203,
    categoryId: 7,
    categoryCode: 'peinado',
    categoryName: 'Cabello',
    name: 'Cabello 3',
    spriteUrl: '/cosmetics/cabello/cabello_3.png',
    thumbnailUrl: '/cosmetics/cabello/cabello_3_thumb.png',
    zIndex: 50,
    tags: ['cabello'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9204,
    categoryId: 7,
    categoryCode: 'peinado',
    categoryName: 'Cabello',
    name: 'Cabello 4',
    spriteUrl: '/cosmetics/cabello/cabello_4.png',
    thumbnailUrl: '/cosmetics/cabello/cabello_4_thumb.png',
    zIndex: 50,
    tags: ['cabello'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
];

// ─── Cosméticos de Ropa Superior (locales) ─────────────────────────────────────────
export const ROPA_SUPERIOR_ASSETS: CatalogAsset[] = [
  {
    id: 9301,
    categoryId: 5,
    categoryCode: 'ropa_superior',
    categoryName: 'Ropa superior',
    name: 'Camiseta Azul',
    spriteUrl: '/cosmetics/ropa_superior/camisa1.png',
    thumbnailUrl: '/cosmetics/ropa_superior/camisa1_thumb.png',
    zIndex: 30,
    tags: ['camiseta', 'azul', 'ropa'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9302,
    categoryId: 5,
    categoryCode: 'ropa_superior',
    categoryName: 'Ropa superior',
    name: 'Camiseta Negra Mango',
    spriteUrl: '/cosmetics/ropa_superior/camisa2.png',
    thumbnailUrl: '/cosmetics/ropa_superior/camisa2_thumb.png',
    zIndex: 30,
    tags: ['camiseta', 'negra', 'mango', 'ropa'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9303,
    categoryId: 5,
    categoryCode: 'ropa_superior',
    categoryName: 'Ropa superior',
    name: 'Camiseta Rosa Paleta',
    spriteUrl: '/cosmetics/ropa_superior/camisa3.png',
    thumbnailUrl: '/cosmetics/ropa_superior/camisa3_thumb.png',
    zIndex: 30,
    tags: ['camiseta', 'rosa', 'paleta', 'ropa'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9304,
    categoryId: 5,
    categoryCode: 'ropa_superior',
    categoryName: 'Ropa superior',
    name: 'Camiseta Blanca Mango',
    spriteUrl: '/cosmetics/ropa_superior/camisa4.png',
    thumbnailUrl: '/cosmetics/ropa_superior/camisa4_thumb.png',
    zIndex: 30,
    tags: ['camiseta', 'blanca', 'mango', 'ropa'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
];

// â”€â”€â”€ Cosméticos de Ropa Inferior (locales) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const ROPA_INFERIOR_ASSETS: CatalogAsset[] = [
  {
    id: 9501,
    categoryId: 3,
    categoryCode: 'ropa_inferior',
    categoryName: 'Ropa inferior',
    name: 'Pantalón Negro Clásico',
    spriteUrl: '/cosmetics/ropa_inferior/ropa_inf1.png',
    thumbnailUrl: '/cosmetics/ropa_inferior/ropa_inf1_thumb.png',
    zIndex: 20,
    tags: ['pantalon', 'negro', 'ropa_inferior'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9502,
    categoryId: 3,
    categoryCode: 'ropa_inferior',
    categoryName: 'Ropa inferior',
    name: 'Bermuda Mostaza',
    spriteUrl: '/cosmetics/ropa_inferior/ropa_inf2.png',
    thumbnailUrl: '/cosmetics/ropa_inferior/ropa_inf2_thumb.png',
    zIndex: 20,
    tags: ['bermuda', 'mostaza', 'ropa_inferior'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9503,
    categoryId: 3,
    categoryCode: 'ropa_inferior',
    categoryName: 'Ropa inferior',
    name: 'Short Gris Claro',
    spriteUrl: '/cosmetics/ropa_inferior/ropa_inf3.png',
    thumbnailUrl: '/cosmetics/ropa_inferior/ropa_inf3_thumb.png',
    zIndex: 20,
    tags: ['short', 'gris', 'ropa_inferior'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9504,
    categoryId: 3,
    categoryCode: 'ropa_inferior',
    categoryName: 'Ropa inferior',
    name: 'Short Rosa',
    spriteUrl: '/cosmetics/ropa_inferior/ropa_inf4.png',
    thumbnailUrl: '/cosmetics/ropa_inferior/ropa_inf4_thumb.png',
    zIndex: 20,
    tags: ['short', 'rosa', 'ropa_inferior'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
];

// â”€â”€â”€ Cosméticos de Calzado / Zapatos (locales) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const CALZADO_ASSETS: CatalogAsset[] = [
  {
    id: 9401,
    categoryId: 2,
    categoryCode: 'calzado',
    categoryName: 'Zapatos',
    name: 'Zapatos Negros Urbanos',
    spriteUrl: '/cosmetics/zapatos/zapatos_1.png',
    thumbnailUrl: '/cosmetics/zapatos/zapatos_1_thumb.png',
    zIndex: 15,
    tags: ['zapatos', 'negro', 'calzado'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
  {
    id: 9402,
    categoryId: 2,
    categoryCode: 'calzado',
    categoryName: 'Zapatos',
    name: 'Zapatos Guinda Urbanos',
    spriteUrl: '/cosmetics/zapatos/zapatos_2.png',
    thumbnailUrl: '/cosmetics/zapatos/zapatos_2_thumb.png',
    zIndex: 15,
    tags: ['zapatos', 'guinda', 'calzado'],
    isDefault: false,
    supportsTint: false,
    isEquipable: true,
    acquisitionType: 'UNLOCKED',
  },
];

export const ALL_EDITOR_KNOWN_ASSETS: CatalogAsset[] = [
  ...ROSTRO_EYE_ASSETS,
  ...ROSTRO_MOUTH_ASSETS,
  ...CABELLO_ASSETS,
  ...ROPA_SUPERIOR_ASSETS,
  ...ROPA_INFERIOR_ASSETS,
  ...CALZADO_ASSETS,
];

export interface MangoBodyOption {
  id: string;
  name: string;
  imageUrl: string;
  imageUrlBald?: string;
  cardBg: string;
  pillBg: string;
}

export const MANGO_BODY_OPTIONS: MangoBodyOption[] = [
  {
    id: 'mango_maduro',
    name: 'Mango Maduro',
    imageUrl: '/mango_base.png',
    imageUrlBald: '/mango_base_bald.png',
    cardBg: 'bg-[var(--primary-soft)]',
    pillBg: 'bg-[var(--primary-mid)] text-white',
  },
  {
    id: 'mango_verde',
    name: 'Mango Verde',
    imageUrl: '/mango_verde.png',
    imageUrlBald: '/mango_verde_bald.png',
    cardBg: 'bg-[var(--accent-emerald-soft)]',
    pillBg: 'bg-[var(--accent-emerald)] text-[var(--bg-grad-bot)]',
  },
  {
    id: 'mango_pinton',
    name: 'Mango Pintón',
    imageUrl: '/mango_pinton.png',
    imageUrlBald: '/mango_pinton_bald.png',
    cardBg: 'bg-[var(--accent-gold-soft)]',
    pillBg: 'bg-[var(--accent-gold)] text-[var(--bg-grad-bot)]',
  },
];

interface AvatarStudioEditorPageProps {
  onNavigateToAdmin?: () => void;
}

/**
 * Devuelve el z-index correcto para cada categoría de cosmético.
 * Orden estricto: Cuerpo base (10) -> Calzado (15) -> Pantalón (20) -> Camisa (30) -> Rostro (50) -> Boca (51) -> Cabello (60) -> Accesorios (70).
 * Calzado debajo de ropa_inferior para que los pantalones largos lo cubran adecuadamente.
 */
function getCategoryZIndex(categoryCode: string): number {
  switch (categoryCode) {
    case 'cuerpo_base':   return 10;
    case 'calzado':       return 15;
    case 'ropa_inferior': return 20;
    case 'ropa_superior': return 30;
    case 'rostro':        return 50;
    case 'boca':          return 51;
    case 'peinado':       return 60;
    case 'accesorios':    return 70;
    default:              return 35;
  }
}

/**
 * Renderizado de capas cosméticas sobre el canvas del avatar.
 * Dibuja cada imagen original completa sin deformaciones ni recortes forzados.
 */
function drawAdaptedLayer(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  categoryCode: string,
  width = 512,
  height = 512
) {
  ctx.drawImage(img, 0, 0, width, height);
}

/**
 * Componente que renderiza una capa cosmética adaptada sobre el avatar (lienzo)
 * mientras el catálogo mantiene la imagen original completa.
 */
const AdaptedLayerImg: React.FC<{
  item: CatalogAsset;
  zIndex: number;
}> = ({ item, zIndex }) => {
  return (
    <img
      src={item.spriteUrl}
      alt={item.name}
      style={{ zIndex }}
      className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
    />
  );
};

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

  // --- GESTIÓN DE MÚLTIPLES OUTFITS (HU-02) ---
  const [savedOutfits, setSavedOutfits] = useState<OutfitResponseDto[]>([]);
  const [isOutfitsModalOpen, setIsOutfitsModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadSavedOutfits = async () => {
    try {
      const userOutfits = await outfitApi.getUserOutfits();
      setSavedOutfits(userOutfits);
    } catch (e) {
      console.warn('No se pudieron obtener outfits guardados:', e);
    }
  };

  /**
   * useEffect de inicialización:
   * Carga las categorías y las reglas, luego busca el cuerpo base por defecto
   * para equiparlo de inmediato y deja el resto de ranuras en "null" (Ninguno).
   */
  useEffect(() => {
    const initEditor = async () => {
      try {
        setLoading(true);
        const [cats, rules, userOutfits] = await Promise.all([
          catalogApi.getCategories(),
          adminIncompatibilityApi.getRules(),
          outfitApi.getUserOutfits().catch(() => []),
        ]);
        setCategories(cats);
        setIncompatibilityRules(rules);
        setSavedOutfits(userOutfits);

        const allAssets = await catalogApi.getCatalogAssets({ availableOnly: true });
        const baseAsset =
          allAssets.find((a) => a.categoryCode === 'cuerpo_base' && a.isDefault) ||
          allAssets.find((a) => a.categoryCode === 'cuerpo_base') ||
          null;

        const initialEquipped: Record<string, CatalogAsset | null> = {
          cuerpo_base: baseAsset,
          rostro: null,       // Representa "Ninguno" en ojos
          boca: null,         // Representa "Ninguno" en bocas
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
    if (categoryCode === 'cuerpo_base') {
      alert(`La ranura 'Cuerpo' es obligatoria para la silueta del avatar.`);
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
      const pickRandom = (arr: CatalogAsset[]) =>
        arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : null;

      // Seleccionar estado de mango aleatorio
      const randomMango = MANGO_BODY_OPTIONS[Math.floor(Math.random() * MANGO_BODY_OPTIONS.length)];
      setSelectedBodyId(randomMango.id);

      // Desactivar expresiones faciales artificiales (se usan cosméticos png)
      setEyesStyle('none');
      setMouthStyle('none');

      // Cosméticos faciales aleatorios (ojos y bocas independientes)
      const randomEye =
        Math.random() > 0.2
          ? ROSTRO_EYE_ASSETS[Math.floor(Math.random() * ROSTRO_EYE_ASSETS.length)]
          : null;
      const randomMouth =
        Math.random() > 0.2
          ? ROSTRO_MOUTH_ASSETS[Math.floor(Math.random() * ROSTRO_MOUTH_ASSETS.length)]
          : null;

      // Usar assets locales (z-index garantizado) para ropa y zapatos
      const randomTop    = Math.random() > 0.15 ? pickRandom(ROPA_SUPERIOR_ASSETS) : null;
      const randomBottom = Math.random() > 0.15 ? pickRandom(ROPA_INFERIOR_ASSETS) : null;
      const randomShoes  = Math.random() > 0.15 ? pickRandom(CALZADO_ASSETS)       : null;
      const randomHair   = Math.random() > 0.15 ? pickRandom(CABELLO_ASSETS)        : null;

      setEquippedAssets((prev) => ({
        ...prev,
        rostro: randomEye,
        boca: randomMouth,
        peinado: randomHair,
        ropa_superior: randomTop,
        ropa_inferior: randomBottom,
        calzado: randomShoes,
        accesorios: null,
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
      boca: null,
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
   * Exporta el avatar actual compuesto en formato PNG de alta resolución (512x512)
   * con transparencia y descarga directa al equipo del usuario.
   */
  const handleExportPng = async () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const loadImage = (src: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('No se pudo cargar la imagen: ' + src));
          img.src = src;
        });
      };

      // 1. Imagen base del mango (con o sin tallo según peinado)
      const baseSrc = equippedAssets.peinado !== null
        ? currentBodyOption.imageUrlBald || currentBodyOption.imageUrl
        : currentBodyOption.imageUrl;

      try {
        const baseImg = await loadImage(baseSrc);
        ctx.drawImage(baseImg, 0, 0, 512, 512);
      } catch (err) {
        console.warn('Error al cargar imagen base para exportar:', err);
      }

      // 2. Capas cosméticas equipadas ordenadas por zIndex garantizado por categoría
      const layersToDraw = Object.values(equippedAssets)
        .filter(
          (a): a is CatalogAsset =>
            a !== null &&
            a.categoryCode !== 'cuerpo_base' &&
            !(a.categoryCode === 'rostro' && a.isDefault)
        )
        .sort((a, b) => getCategoryZIndex(a.categoryCode) - getCategoryZIndex(b.categoryCode));

      for (const layer of layersToDraw) {
        try {
          const layerImg = await loadImage(layer.spriteUrl);
          drawAdaptedLayer(ctx, layerImg, layer.categoryCode, 512, 512);
        } catch (err) {
          console.warn('Error al cargar capa cosmética para exportar:', layer.name, err);
        }
      }

      // 3. Generar descarga directa en el navegador
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const filename = (outfitName.trim() || currentBodyOption.name || 'avatar_mango')
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '_');
        a.href = url;
        a.download = `${filename}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        setToastMessage(`✓ Avatar "${filename}.png" descargado exitosamente.`);
        setTimeout(() => setToastMessage(null), 3000);
      }, 'image/png');
    } catch (e: any) {
      alert('Error al exportar avatar: ' + e.message);
    }
  };

  /**
   * Empaqueta las ranuras equipadas y guarda el Outfit en la base de datos (HU-02).
   */
  const handleSaveOutfit = async () => {
    try {
      setIsSaving(true);
      setFeedbackError(null);

      // 7 ranuras oficiales del sistema Toonix (cuerpo_base, rostro, peinado, ropa_superior, ropa_inferior, calzado, accesorios)
      // Ojos y bocas forman parte conjuntamente de la categoría oficial 'rostro'
      const slotsPayload: Record<string, { assetId: number; zIndex?: number }> = {};

      if (equippedAssets.cuerpo_base) {
        slotsPayload['cuerpo_base'] = {
          assetId: equippedAssets.cuerpo_base.id,
          zIndex: equippedAssets.cuerpo_base.zIndex,
        };
      }

      // Rostro: Ojos y Boca tienen ranuras oficiales independientes
      if (equippedAssets.rostro) {
        slotsPayload['rostro'] = {
          assetId: equippedAssets.rostro.id,
          zIndex: equippedAssets.rostro.zIndex,
        };
      }

      if (equippedAssets.boca) {
        slotsPayload['boca'] = {
          assetId: equippedAssets.boca.id,
          zIndex: equippedAssets.boca.zIndex,
        };
      }

      if (equippedAssets.peinado) {
        slotsPayload['peinado'] = {
          assetId: equippedAssets.peinado.id,
          zIndex: equippedAssets.peinado.zIndex,
        };
      }

      if (equippedAssets.ropa_superior) {
        slotsPayload['ropa_superior'] = { assetId: equippedAssets.ropa_superior.id, zIndex: equippedAssets.ropa_superior.zIndex };
      }
      if (equippedAssets.ropa_inferior) {
        slotsPayload['ropa_inferior'] = { assetId: equippedAssets.ropa_inferior.id, zIndex: equippedAssets.ropa_inferior.zIndex };
      }
      if (equippedAssets.calzado) {
        slotsPayload['calzado'] = { assetId: equippedAssets.calzado.id, zIndex: equippedAssets.calzado.zIndex };
      }
      if (equippedAssets.accesorios) {
        slotsPayload['accesorios'] = { assetId: equippedAssets.accesorios.id, zIndex: equippedAssets.accesorios.zIndex };
      }

      const defaultName =
        selectedBodyId === 'mango_verde'
          ? 'Mango Verde'
          : selectedBodyId === 'mango_pinton'
          ? 'Mango Pintón'
          : 'Mango Maduro';
      const cleanName = outfitName.trim() || defaultName;

      await outfitApi.saveOutfit({
        name: cleanName,
        skinColor: skinColor,
        bodyId: selectedBodyId,
        eyesStyle: eyesStyle,
        mouthStyle: mouthStyle,
        slots: slotsPayload,
        metadata: {
          equippedAssetsSnapshot: { ...equippedAssets },
        },
      });

      // Refrescar la lista de múltiples outfits del usuario
      await loadSavedOutfits();

      setSaveSuccess(true);
      setHasUnsavedChanges(false);
      setToastMessage(`✓ Outfit "${cleanName}" guardado en tu guardarropa.`);
      setTimeout(() => {
        setSaveSuccess(false);
        setToastMessage(null);
      }, 3500);
    } catch (err: any) {
      setFeedbackError(err.message || 'Error al persistir el avatar en la base de datos');
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Carga un outfit guardado en el editor (CA-HU02.2).
   */
  const handleSelectOutfit = (outfit: OutfitResponseDto) => {
    const manifest = outfit.manifest;
    if (!manifest) return;

    // 1. Restaurar silueta de mango
    if (manifest.bodyId) {
      setSelectedBodyId(manifest.bodyId);
    }
    // 2. Restaurar color
    if (manifest.skinColor) {
      setSkinColor(manifest.skinColor);
    }
    // 3. Restaurar estilos de expresiones
    if (manifest.eyesStyle) {
      setEyesStyle(manifest.eyesStyle as EyeStyle);
    }
    if (manifest.mouthStyle) {
      setMouthStyle(manifest.mouthStyle as MouthStyle);
    }

    // 4. Restaurar piezas equipadas (desde snapshot o mapeo de ranuras)
    if (manifest.metadata?.equippedAssetsSnapshot) {
      const restored = { ...manifest.metadata.equippedAssetsSnapshot } as Record<string, CatalogAsset | null>;
      // Si faltara alguna ranura en snapshot pero está en slots, resolverla
      if (manifest.slots) {
        for (const [slotKey, slotData] of Object.entries(manifest.slots)) {
          if (!slotData?.assetId) continue;
          if (!restored[slotKey]) {
            const found = ALL_EDITOR_KNOWN_ASSETS.find((a) => a.id === slotData.assetId);
            if (found) restored[slotKey] = found;
          }
        }
      }
      setEquippedAssets(restored);
    } else if (manifest.slots) {
      const restored: Record<string, CatalogAsset | null> = {
        cuerpo_base: equippedAssets.cuerpo_base || null,
        rostro: null,
        boca: null,
        peinado: null,
        ropa_superior: null,
        ropa_inferior: null,
        calzado: null,
        accesorios: null,
      };

      for (const [, slotData] of Object.entries(manifest.slots)) {
        if (!slotData) continue;
        const assetId = slotData.assetId;
        const eye = ROSTRO_EYE_ASSETS.find((a) => a.id === assetId);
        if (eye) { restored['rostro'] = eye; continue; }
        const mouth = ROSTRO_MOUTH_ASSETS.find((a) => a.id === assetId);
        if (mouth) { restored['boca'] = mouth; continue; }
        const hair = CABELLO_ASSETS.find((a) => a.id === assetId);
        if (hair) { restored['peinado'] = hair; continue; }
        const top = ROPA_SUPERIOR_ASSETS.find((a) => a.id === assetId);
        if (top) { restored['ropa_superior'] = top; continue; }
      }
      setEquippedAssets(restored);
    }

    setOutfitName(outfit.name);
    setHasUnsavedChanges(false);
    setIsOutfitsModalOpen(false);
    setToastMessage(`✓ Outfit "${outfit.name}" cargado en el editor.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  /**
   * Elimina un outfit del usuario (CA-HU02.1).
   */
  const handleDeleteOutfit = async (outfitId: number) => {
    try {
      await outfitApi.deleteOutfit(outfitId);
      await loadSavedOutfits();
      setToastMessage('Outfit eliminado del guardarropa.');
      setTimeout(() => setToastMessage(null), 2500);
    } catch (err: any) {
      alert(`No se pudo eliminar el outfit: ${err.message}`);
    }
  };

  // --- TEXTO PRINCIPAL ESTÃTICO DE LA PLATAFORMA ---
  const pageHeadline = 'Hazlo a tu manera.';
  const pageSubtitle = 'Mezcla, prueba y crea un avatar que sea tan único como tú.';

  const activeTabObj = CATEGORY_NAV_TABS.find((t) => t.id === activeTab);
  const activeCategoryName = activeTabObj?.label || 'Cuerpo';

  return (
    <div className="platform-skin h-full w-full overflow-hidden bg-[var(--bg-grad-mid)] text-[var(--text-main)] flex flex-col px-6 py-4 select-none">
      <div className="w-full max-w-7xl mx-auto h-full flex flex-col gap-4 min-h-0">

        {/* =====================================================================
            ENCABEZADO SUPERIOR
            ===================================================================== */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 shrink-0">
          <div>
            <h1 className="text-3xl font-black text-[var(--text-main)] tracking-tight">
              {pageHeadline}
            </h1>
            <p className="text-xs text-[var(--text-soft)] font-medium mt-1">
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
                  className={`w-[78px] h-[72px] rounded-[14px_3px_14px_3px] flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${isActive
                    ? 'bg-[var(--primary-mid)] text-white shadow-[var(--bevel-btn-primary)] border-[3px] border-[var(--primary-border)]'
                    : 'bg-[var(--panel-card-bg)] border-[3px] border-[var(--panel-border-soft)] text-[var(--text-main)] hover:brightness-125 shadow-[var(--bevel-btn-secondary)]'
                    }`}
                >
                  <img
                    src={isActive ? `/icons/${tab.id}_white.png` : `/icons/${tab.id}_purple.png`}
                    alt={tab.label}
                    className="w-6 h-6 object-contain pointer-events-none select-none transition-transform"
                  />
                  <span className={`text-[10px] font-bold leading-tight line-clamp-1 ${isActive ? 'text-white' : 'text-[var(--text-main)]'}`}>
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
          <div className="lg:col-span-5 h-full flex flex-col justify-between bg-[var(--panel-base)] border-[3px] border-[var(--panel-border-outer)] rounded-[20px_3px_20px_3px] p-5 shadow-[var(--surface-panel-shadow)] min-h-0 overflow-hidden relative">
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center relative overflow-hidden py-1">

              <div
                className="relative w-[340px] h-[340px] max-w-full max-h-full aspect-square transition-transform"
                style={{ transform: `scale(${zoomLevel / 100})` }}
              >
                <ToonixPreviewer
                  baseImageUrl={
                    equippedAssets.peinado !== null
                      ? currentBodyOption.imageUrlBald || currentBodyOption.imageUrl
                      : currentBodyOption.imageUrl
                  }
                  skinColorHex={skinColor}
                  bodyPattern={bodyPattern}
                  eyesStyle={eyesStyle}
                  mouthStyle={mouthStyle}
                  width={340}
                  height={340}
                  showPedestal={false}
                />

                {/* Superposición de prendas equipadas — z-index garantizado por categoría */}
                {Object.values(equippedAssets)
                  .filter(
                    (a): a is CatalogAsset =>
                      a !== null &&
                      a.categoryCode !== 'cuerpo_base' &&
                      !(a.categoryCode === 'rostro' && a.isDefault)
                  )
                  .sort((a, b) => getCategoryZIndex(a.categoryCode) - getCategoryZIndex(b.categoryCode))
                  .map((item) => (
                    <AdaptedLayerImg
                      key={item.id}
                      item={item}
                      zIndex={getCategoryZIndex(item.categoryCode)}
                    />
                  ))}
              </div>
            </div>

            {/* Controles del visor (Aleatorio, Zoom, Reset) */}
            <div className="flex items-center justify-between pt-3 border-t border-[var(--panel-border-faint)] shrink-0">
              <button
                type="button"
                onClick={handleRandomize}
                className="tactile-btn-dark px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[var(--text-soft)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="3" />
                  <circle cx="8" cy="8" r="1.5" fill="currentColor" />
                  <circle cx="16" cy="8" r="1.5" fill="currentColor" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                  <circle cx="8" cy="16" r="1.5" fill="currentColor" />
                  <circle cx="16" cy="16" r="1.5" fill="currentColor" />
                </svg>
                <span>Aleatorio</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-soft)] bg-[var(--panel-inset-bg)] px-2.5 py-1 rounded-[10px_2px_10px_2px] border border-[var(--panel-border-soft)]">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(70, z - 10))}
                  className="hover:text-[var(--text-main)] px-1 font-bold text-sm cursor-pointer select-none"
                  title="Alejar"
                >
                  -
                </button>
                <span className="min-w-[40px] text-center font-mono">{zoomLevel}%</span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(180, z + 10))}
                  className="hover:text-[var(--text-main)] px-1 font-bold text-sm"
                  title="Acercar"
                >
                  +
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleExportPng}
                  title="Descargar avatar en formato PNG transparente (512x512)"
                  className="tactile-btn-dark px-2.5 py-1.5 text-xs font-bold text-[var(--primary-border)] transition-all cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-[var(--primary-border)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  title="Reiniciar avatar al estado base"
                  className="tactile-btn-dark w-8 h-8 text-xs font-bold transition-all cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-[var(--text-soft)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Nombre y Botón Guardar */}
            <div className="mt-3 pt-3 border-t border-[var(--panel-border-faint)] space-y-2 shrink-0">
              <div className="flex justify-between items-center text-[11px] font-bold text-[var(--text-soft)]">
                <span>Nombre de tu avatar</span>
                <span className="text-[var(--text-dim)] font-mono">{outfitName.length} / 24</span>
              </div>

              <input
                type="text"
                maxLength={24}
                value={outfitName}
                placeholder="Ej: Mango Aventurero"
                onChange={(e) => {
                  setOutfitName(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="w-full bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[10px_2px_10px_2px] px-4 py-2 text-xs font-semibold text-[var(--text-main)] outline-none focus:border-[var(--primary-border)] transition-all shadow-[var(--bevel-inset)]"
              />

              <div className="flex items-center justify-between pt-0.5 gap-2">
                <button
                  type="button"
                  onClick={() => setIsOutfitsModalOpen(true)}
                  className="tactile-btn-dark px-3 py-2 text-xs font-bold text-[var(--primary-border)] transition-all cursor-pointer"
                  title="Abrir guardarropa de outfits guardados"
                >
                  <svg className="w-3.5 h-3.5 text-[var(--primary-border)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /></svg>
                  <span>Mis Outfits ({savedOutfits.length})</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveOutfit}
                  disabled={isSaving}
                  className="tactile-btn-purple px-5 py-2 text-xs font-bold transition-all disabled:opacity-60 cursor-pointer shrink-0"
                >
                  {isSaving ? (
                    <span>Guardando...</span>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Guardar</span>
                    </>
                  )}
                </button>
              </div>

              {toastMessage && (
                <div className="bg-[var(--accent-emerald-soft)] border-[3px] border-[var(--accent-emerald)] text-[var(--accent-emerald)] text-[11px] font-bold px-3 py-1.5 rounded-[14px_3px_14px_3px] text-center animate-in fade-in">
                  {toastMessage}
                </div>
              )}
              {feedbackError && (
                <div className="bg-[var(--accent-crimson-soft)] border-[3px] border-[var(--accent-crimson)] text-[var(--accent-crimson)] text-[11px] font-bold px-3 py-1.5 rounded-[14px_3px_14px_3px] text-center animate-in fade-in">
                  {feedbackError}
                </div>
              )}
            </div>
          </div>

          {/* COLUMNA DERECHA: PANEL DE SELECCIÓN */}
          <div className="lg:col-span-7 h-full flex flex-col bg-[var(--panel-base)] border-[3px] border-[var(--panel-border-outer)] rounded-[20px_3px_20px_3px] p-6 shadow-[var(--surface-panel-shadow)] min-h-0 overflow-hidden">
            <div className="pb-3 border-b border-[var(--panel-border-faint)] shrink-0">
              <h2 className="text-xl font-black text-[var(--text-main)]">
                {activeCategoryName}
              </h2>
              {activeTab === 'cuerpo_base' && (
                <p className="text-xs text-[var(--text-soft)] font-medium mt-0.5">
                  Selecciona el estado del mango
                </p>
              )}
              {activeTab === 'rostro' && (
                <p className="text-xs text-[var(--text-soft)] font-medium mt-0.5">
                  Selecciona la expresión de tu avatar
                </p>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto py-3 pr-1 scrollbar-thin">

              {/* =========================================================
                  VISTA 1: ROSTRO (OJOS Y BOCAS)
                  ========================================================= */}
              {activeTab === 'rostro' && (
                <div className="space-y-4">
                  {/* SECCIÓN 1: OJOS */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="text-sm">ðŸ‘</span>
                      <h3 className="text-xs font-black tracking-wider uppercase text-[var(--text-soft)]">
                        Ojos
                      </h3>
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                      {/* Opción 1: Ninguno (Ojos) */}
                      <button
                        type="button"
                        onClick={() => handleUnequipAsset('rostro')}
                        title="Sin ojos"
                        className={`p-2 rounded-[14px_3px_14px_3px] flex items-center justify-center transition-all cursor-pointer relative aspect-square ${
                          equippedAssets.rostro === null || equippedAssets.rostro === undefined
                            ? 'bg-[var(--primary-soft)] border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                            : 'bg-[var(--panel-card-bg)] border border-[var(--panel-border-soft)] hover:brightness-125'
                        }`}
                      >
                        {(equippedAssets.rostro === null || equippedAssets.rostro === undefined) && (
                          <div className="w-4 h-4 rounded-full bg-[var(--primary-mid)] text-white text-[9px] font-black flex items-center justify-center absolute top-1 right-1 shadow-[var(--bevel-btn-secondary)]">
                            ✓
                          </div>
                        )}

                        <div className="w-full h-full flex items-center justify-center text-[var(--text-dim)]">
                          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <circle cx="12" cy="12" r="9" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </div>
                      </button>

                      {/* Lista de Ojos 1 a 6 */}
                      {ROSTRO_EYE_ASSETS.map((asset) => {
                        const isEquipped = equippedAssets.rostro?.id === asset.id;
                        return (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() => handleEquipAsset('rostro', asset)}
                            title={asset.name}
                            className={`p-2 rounded-[14px_3px_14px_3px] flex items-center justify-center transition-all cursor-pointer relative aspect-square ${
                              isEquipped
                                ? 'bg-[var(--primary-soft)] border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                                : 'bg-[var(--panel-card-bg)] border border-[var(--panel-border-soft)] hover:brightness-125'
                            }`}
                          >
                            {isEquipped && (
                              <div className="w-4 h-4 rounded-full bg-[var(--primary-mid)] text-white text-[9px] font-black flex items-center justify-center absolute top-1 right-1 shadow-[var(--bevel-btn-secondary)]">
                                ✓
                              </div>
                            )}

                            <div className="w-full h-full flex items-center justify-center p-1">
                              <img
                                src={asset.thumbnailUrl || asset.spriteUrl}
                                alt={asset.name}
                                className="w-full h-full object-contain filter drop-shadow-2xs select-none transition-transform hover:scale-110"
                                draggable={false}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SECCIÓN 2: BOCAS */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <svg className="w-4 h-4 text-[var(--text-soft)] inline mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 13a5 5 0 0 0 10 0" /></svg>
                      <h3 className="text-xs font-black tracking-wider uppercase text-[var(--text-soft)]">
                        Bocas
                      </h3>
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                      {/* Opción 1: Ninguno (Boca) */}
                      <button
                        type="button"
                        onClick={() => handleUnequipAsset('boca')}
                        title="Sin boca"
                        className={`p-2 rounded-[14px_3px_14px_3px] flex items-center justify-center transition-all cursor-pointer relative aspect-square ${
                          equippedAssets.boca === null || equippedAssets.boca === undefined
                            ? 'bg-[var(--primary-soft)] border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                            : 'bg-[var(--panel-card-bg)] border border-[var(--panel-border-soft)] hover:brightness-125'
                        }`}
                      >
                        {(equippedAssets.boca === null || equippedAssets.boca === undefined) && (
                          <div className="w-4 h-4 rounded-full bg-[var(--primary-mid)] text-white text-[9px] font-black flex items-center justify-center absolute top-1 right-1 shadow-[var(--bevel-btn-secondary)]">
                            ✓
                          </div>
                        )}

                        <div className="w-full h-full flex items-center justify-center text-[var(--text-dim)]">
                          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <circle cx="12" cy="12" r="9" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </div>
                      </button>

                      {/* Lista de Bocas 1 a 6 */}
                      {ROSTRO_MOUTH_ASSETS.map((asset) => {
                        const isEquipped = equippedAssets.boca?.id === asset.id;
                        return (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() => handleEquipAsset('boca', asset)}
                            title={asset.name}
                            className={`p-2 rounded-[14px_3px_14px_3px] flex items-center justify-center transition-all cursor-pointer relative aspect-square ${
                              isEquipped
                                ? 'bg-[var(--primary-soft)] border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                                : 'bg-[var(--panel-card-bg)] border border-[var(--panel-border-soft)] hover:brightness-125'
                            }`}
                          >
                            {isEquipped && (
                              <div className="w-4 h-4 rounded-full bg-[var(--primary-mid)] text-white text-[9px] font-black flex items-center justify-center absolute top-1 right-1 shadow-[var(--bevel-btn-secondary)]">
                                ✓
                              </div>
                            )}

                            <div className="w-full h-full flex items-center justify-center p-1">
                              <img
                                src={asset.thumbnailUrl || asset.spriteUrl}
                                alt={asset.name}
                                className="w-full h-full object-contain filter drop-shadow-2xs select-none transition-transform hover:scale-110"
                                draggable={false}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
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
                        className={`relative rounded-[20px_3px_20px_3px] p-4 flex flex-col justify-between items-center cursor-pointer transition-all duration-200 select-none ${mango.cardBg} ${
                          isSelected
                            ? 'border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                            : 'border-[3px] border-transparent hover:brightness-110'
                        }`}
                      >
                        {/* Indicador de Selección con Checkmark */}
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[var(--primary-mid)] text-white flex items-center justify-center text-[10px] font-black absolute top-3.5 right-3.5 shadow-[var(--bevel-btn-secondary)]">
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
                          className={`w-full py-2.5 px-3 rounded-[14px_3px_14px_3px] text-center text-xs font-black tracking-tight ${mango.pillBg} shadow-[var(--bevel-btn-secondary)]`}
                        >
                          {mango.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* =========================================================
                  VISTA 3A: CABELLO (COSMÉTICOS LOCALES)
                  ========================================================= */}
              {activeTab === 'peinado' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <svg className="w-4 h-4 text-[var(--text-soft)] inline mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" /></svg>
                    <h3 className="text-xs font-black tracking-wider uppercase text-[var(--text-soft)]">
                      Peinados
                    </h3>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {/* Ninguno */}
                    <button
                      type="button"
                      onClick={() => handleUnequipAsset('peinado')}
                      title="Sin cabello"
                      className={`p-2 rounded-[14px_3px_14px_3px] flex items-center justify-center transition-all cursor-pointer relative aspect-square ${
                        equippedAssets.peinado === null || equippedAssets.peinado === undefined
                          ? 'bg-[var(--primary-soft)] border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                          : 'bg-[var(--panel-card-bg)] border border-[var(--panel-border-soft)] hover:brightness-125'
                      }`}
                    >
                      {(equippedAssets.peinado === null || equippedAssets.peinado === undefined) && (
                        <div className="w-4 h-4 rounded-full bg-[var(--primary-mid)] text-white text-[9px] font-black flex items-center justify-center absolute top-1 right-1 shadow-[var(--bevel-btn-secondary)]">
                          ✓
                        </div>
                      )}
                      <div className="w-full h-full flex items-center justify-center text-[var(--text-dim)]">
                        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <circle cx="12" cy="12" r="9" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </div>
                    </button>

                    {/* Lista de Cabellos */}
                    {CABELLO_ASSETS.map((asset) => {
                      const isEquipped = equippedAssets.peinado?.id === asset.id;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => handleEquipAsset('peinado', asset)}
                          title={asset.name}
                          className={`p-2 rounded-[14px_3px_14px_3px] flex items-center justify-center transition-all cursor-pointer relative aspect-square ${
                            isEquipped
                              ? 'bg-[var(--primary-soft)] border-[3px] border-[var(--primary-border)] shadow-[var(--bevel-btn-secondary)]'
                              : 'bg-[var(--panel-card-bg)] border border-[var(--panel-border-soft)] hover:brightness-125'
                          }`}
                        >
                          {isEquipped && (
                            <div className="w-4 h-4 rounded-full bg-[var(--primary-mid)] text-white text-[9px] font-black flex items-center justify-center absolute top-1 right-1 shadow-[var(--bevel-btn-secondary)]">
                              ✓
                            </div>
                          )}
                          <div className="w-full h-full flex items-center justify-center p-1">
                            <img
                              src={asset.thumbnailUrl || asset.spriteUrl}
                              alt={asset.name}
                              className="w-full h-full object-contain filter drop-shadow-2xs select-none transition-transform hover:scale-110"
                              draggable={false}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* =========================================================
                  VISTA 3B: PRENDAS Y ACCESORIOS (CATÃLOGO DINÃMICO)
                  ========================================================= */}
              {(activeTab === 'ropa_superior' ||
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

      {/* Modal de Outfits Guardados (HU-02) */}
      <SavedOutfitsModal
        isOpen={isOutfitsModalOpen}
        onClose={() => setIsOutfitsModalOpen(false)}
        outfits={savedOutfits}
        onSelectOutfit={handleSelectOutfit}
        onDeleteOutfit={handleDeleteOutfit}
        currentOutfitName={outfitName}
      />
    </div>
  );
};

