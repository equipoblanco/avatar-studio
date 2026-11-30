export interface OutfitSlotDto {
  assetId: number;
  zIndex?: number;
}

export interface EquippedAssetSnapshot {
  id: number;
  name: string;
  categoryCode: string;
  categoryId?: number;
  categoryName?: string;
  spriteUrl: string;
  thumbnailUrl?: string;
  zIndex: number;
  tags?: string[];
  isDefault?: boolean;
  supportsTint?: boolean;
  isEquipable?: boolean;
  acquisitionType?: string;
}

export interface OutfitManifestDto {
  name: string;
  skinColor: string;
  bodyId?: string;
  eyesStyle?: string;
  mouthStyle?: string;
  metadata?: {
    equippedAssetsSnapshot?: Record<string, EquippedAssetSnapshot | null>;
    previewDataUrl?: string;
    cosmeticTransforms?: Record<string, any>;
  };
  slots: Record<string, OutfitSlotDto>;
}

export interface OutfitResponseDto {
  id: number;
  userId: number;
  name: string;
  skinColor: string;
  manifest: OutfitManifestDto;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentValidationResultDto {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
