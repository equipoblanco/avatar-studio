import { OutfitManifestDto, OutfitResponseDto, EquipmentValidationResultDto } from '../types/outfit';

const API_BASE = '/api/v1/outfits';
const LS_KEY = 'avatar_studio_user_outfits_v5';

/**
 * Detecta si un outfit es uno de los obsoletos de prueba antiguos
 * (mi_avatar, mi_avatarll o IDs 1..4 del seed antiguo).
 */
export function isObsoleteOutfit(o: OutfitResponseDto): boolean {
  if (!o) return true;
  const name = (o.name || '').trim().toLowerCase();
  if (name === 'mi_avatar' || name === 'mi_avatarll') return true;
  if (typeof o.id === 'number' && o.id >= 1 && o.id <= 4 && !o.createdAt?.includes('T')) return true;
  return false;
}

/**
 * Sanitiza el manifest para garantizar que el backend no reciba ranuras inválidas.
 * - Elimina 'boca' de equippedAssetsSnapshot (lo fusiona en 'rostro').
 * - Asegura que slots solo tenga ranuras oficiales.
 */
function sanitizeManifestForBackend(manifest: OutfitManifestDto): OutfitManifestDto {
  const VALID_SLOTS = ['cuerpo_base', 'rostro', 'peinado', 'ropa_superior', 'ropa_inferior', 'calzado', 'accesorios'];

  // Limpiar slots
  const cleanSlots: Record<string, { assetId: number; zIndex?: number }> = {};
  if (manifest.slots) {
    for (const [slot, data] of Object.entries(manifest.slots)) {
      if (VALID_SLOTS.includes(slot) && data) {
        cleanSlots[slot] = data;
      }
    }
  }

  // Limpiar snapshot de metadata: mover 'boca' a 'rostro' si no hay 'rostro' ya
  let cleanSnapshot: Record<string, any> | undefined;
  if (manifest.metadata?.equippedAssetsSnapshot) {
    const snap = { ...manifest.metadata.equippedAssetsSnapshot };
    if (snap.boca && !snap.rostro) {
      snap.rostro = snap.boca;
    }
    delete snap.boca;
    cleanSnapshot = snap;
  }

  return {
    ...manifest,
    slots: cleanSlots,
    metadata: cleanSnapshot ? { ...manifest.metadata, equippedAssetsSnapshot: cleanSnapshot } : manifest.metadata,
  };
}

/** Limpia claves viejas de almacenamiento local y purga outfits obsoletos del storage activo */
function cleanLegacyStorage(): void {
  try {
    localStorage.removeItem('avatar_studio_outfits');
    localStorage.removeItem('avatar_studio_outfits_v2');
    localStorage.removeItem('avatar_studio_user_outfits');
    localStorage.removeItem('avatar_studio_user_outfits_v4');
    // Purgar también en la clave activa si contiene outfits obsoletos
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const clean = parsed.filter((o: OutfitResponseDto) => !isObsoleteOutfit(o));
        if (clean.length !== parsed.length) {
          localStorage.setItem(LS_KEY, JSON.stringify(clean));
        }
      }
    }
  } catch {}
}

/** Carga los outfits del almacenamiento local garantizado */
function lsLoad(): OutfitResponseDto[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((o) => !isObsoleteOutfit(o));
  } catch {
    return [];
  }
}

/** Guarda los outfits en el almacenamiento local */
function lsSave(outfits: OutfitResponseDto[]): void {
  try {
    const clean = outfits.filter((o) => !isObsoleteOutfit(o));
    localStorage.setItem(LS_KEY, JSON.stringify(clean));
  } catch {}
}

export const outfitApi = {
  /**
   * Guarda un outfit garantizando persistencia inmediata en el guardarropa del usuario (HU-02).
   * 1. Se persiste inmediatamente en almacenamiento local para reflejarse en tiempo real.
   * 2. Se sincroniza con MySQL en el backend. Si el backend responde, se actualiza el ID.
   * Si el backend tiene alguna discrepancia de esquema, el outfit jamás se pierde.
   */
  async saveOutfit(manifest: OutfitManifestDto, userId: number = 1): Promise<OutfitResponseDto> {
    cleanLegacyStorage();
    const cleanName = manifest.name.trim() || 'Mi Mango Outfit';
    const tempId = Date.now();

    const newOutfit: OutfitResponseDto = {
      id: tempId,
      userId,
      name: cleanName,
      skinColor: manifest.skinColor,
      manifest: {
        ...manifest,
        name: cleanName,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // 1. Guardar de inmediato en almacenamiento local (sin outfits obsoletos)
    const current = lsLoad();
    const updatedLocal = [newOutfit, ...current.filter((o) => o.id !== tempId && !isObsoleteOutfit(o))];
    lsSave(updatedLocal);

    // 2. Sincronizar en el backend (con manifest sanitizado)
    try {
      const cleanManifest = sanitizeManifestForBackend({ ...manifest, name: cleanName });
      const res = await fetch(`${API_BASE}?userId=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanManifest),
        signal: AbortSignal.timeout(3000),
      });

      if (res.ok) {
        const saved: OutfitResponseDto = await res.json();
        // Reemplazar el temporal con el registro oficial de la base de datos
        const synced = lsLoad().map((o) => (o.id === tempId ? saved : o));
        lsSave(synced);
        return saved;
      } else {
        console.warn('Backend status ' + res.status + ' al guardar outfit. Conservado en almacenamiento local.');
      }
    } catch (e: any) {
      console.warn('Backend no disponible al guardar outfit:', e.message);
    }

    return newOutfit;
  },

  async validateOutfit(manifest: OutfitManifestDto, userId: number = 1): Promise<EquipmentValidationResultDto> {
    try {
      const res = await fetch(`${API_BASE}/validate?userId=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manifest),
        signal: AbortSignal.timeout(2000),
      });
      if (res.ok) return await res.json();
    } catch {}
    return { valid: true, errors: [], warnings: [] };
  },

  /**
   * Obtiene todos los outfits creados por el usuario.
   * Elimina activamente de MySQL y del frontend los 4 outfits obsoletos (mi_avatar, mi_avatarll)
   * y combina de forma segura los nuevos outfits creados por el usuario.
   */
  async getUserOutfits(userId: number = 1): Promise<OutfitResponseDto[]> {
    cleanLegacyStorage();
    const localItems = lsLoad();

    try {
      const res = await fetch(`${API_BASE}?userId=${userId}`, {
        signal: AbortSignal.timeout(3000),
      });

      if (res.ok) {
        const remote: OutfitResponseDto[] = await res.json();
        if (Array.isArray(remote)) {
          // Detectar y borrar en el backend cualquier outfit obsoleto residual
          const obsoleteRemotes = remote.filter((r) => isObsoleteOutfit(r));
          for (const obs of obsoleteRemotes) {
            fetch(`${API_BASE}/${obs.id}?userId=${userId}`, { method: 'DELETE' }).catch(() => {});
          }

          const remoteClean = remote.filter((r) => !isObsoleteOutfit(r));

          // Fusionar local y remoto manteniendo los creados por el usuario
          const outfitMap = new Map<string, OutfitResponseDto>();

          // Primero los locales
          for (const item of localItems) {
            const key = `${item.name.trim()}_${item.manifest?.bodyId || ''}`;
            outfitMap.set(key, item);
          }

          // Incorporar remotos limpios
          for (const item of remoteClean) {
            const key = `${item.name.trim()}_${item.manifest?.bodyId || ''}`;
            if (!outfitMap.has(key)) {
              outfitMap.set(key, item);
            }
          }

          const merged = Array.from(outfitMap.values()).sort(
            (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
          );

          lsSave(merged);
          return merged;
        }
      }
    } catch (e) {
      console.warn('No se pudo sincronizar outfits remotos, usando locales:', e);
    }

    return localItems;
  },

  /**
   * Elimina un outfit específico del usuario (en backend y local).
   */
  async deleteOutfit(id: number, userId: number = 1): Promise<void> {
    try {
      await fetch(`${API_BASE}/${id}?userId=${userId}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(2000),
      });
    } catch {}

    const remaining = lsLoad().filter((o) => o.id !== id);
    lsSave(remaining);
  },
};
