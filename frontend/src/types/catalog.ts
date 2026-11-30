export type AssetStatus = 'ACTIVE' | 'INACTIVE';

/**
 * Transformación de ajuste fino aplicada a un cosmético equipado.
 * Permite desplazar, escalar, rotar y reordenar cada capa sin modificar el PNG original.
 */
export interface CosmeticTransform {
  offsetX:  number;  // px offset horizontal (relativo al canvas de 340 px)
  offsetY:  number;  // px offset vertical
  scale:    number;  // factor de escala (1.0 = sin cambio)
  rotation: number;  // grados de rotación
  zIndex:   number;  // orden de capa override
}

export interface Category {
  id: number;
  code: string;
  name: string;
  zIndexDefault: number;
  defaultAssetId?: number | null;
  defaultAssetName?: string | null;
  defaultAssetSpriteUrl?: string | null;
  isRequired: boolean;
}

export interface Asset {
  id: number;
  categoryId: number;
  categoryCode: string;
  categoryName: string;
  name: string;
  spriteUrl: string;
  thumbnailUrl: string;
  zIndex: number;
  tags: string[];
  status: AssetStatus;
  isDefault: boolean;
  supportsTint: boolean;
  obtainable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AssetFormData {
  name: string;
  categoryId: number;
  zIndex: number;
  tags: string[];
  supportsTint: boolean;
  isDefault: boolean;
  file?: File;
  status?: AssetStatus;
  obtainable?: boolean;
}

export interface CatalogAsset {
  id: number;
  categoryId: number;
  categoryCode: string;
  categoryName: string;
  name: string;
  spriteUrl: string;
  thumbnailUrl: string;
  zIndex: number;
  tags: string[];
  isDefault: boolean;
  supportsTint: boolean;
  isEquipable: boolean;
  acquisitionType: 'DEFAULT' | 'UNLOCKED' | 'LOCKED';
}


