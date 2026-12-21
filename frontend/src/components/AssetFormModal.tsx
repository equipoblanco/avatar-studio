import React, { useState, useEffect } from 'react';
import { Asset, AssetFormData, Category } from '../types/catalog';
import { ToonixPreviewer } from './ToonixPreviewer';

interface AssetFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AssetFormData, file?: File) => Promise<void>;
  categories: Category[];
  initialAsset?: Asset | null;
}

export const AssetFormModal: React.FC<AssetFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  categories,
  initialAsset,
}) => {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id || 1);
  const [zIndex, setZIndex] = useState<number>(10);
  const [tagsString, setTagsString] = useState('');
  const [supportsTint, setSupportsTint] = useState(false);
  const [isDefault, setIsDefault] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | undefined>();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialAsset) {
      setName(initialAsset.name);
      setCategoryId(initialAsset.categoryId);
      setZIndex(initialAsset.zIndex);
      setTagsString(initialAsset.tags ? initialAsset.tags.join(', ') : '');
      setSupportsTint(initialAsset.supportsTint);
      setIsDefault(initialAsset.isDefault);
      setPreviewUrl(initialAsset.spriteUrl);
      setSelectedFile(undefined);
    } else {
      setName('');
      const firstCat = categories[0];
      setCategoryId(firstCat?.id || 1);
      setZIndex(firstCat?.zIndexDefault || 10);
      setTagsString('');
      setSupportsTint(false);
      setIsDefault(false);
      setPreviewUrl(null);
      setSelectedFile(undefined);
    }
    setValidationError(null);
  }, [initialAsset, categories, isOpen]);

  if (!isOpen) return null;

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCatId = Number(e.target.value);
    setCategoryId(newCatId);
    const cat = categories.find((c) => c.id === newCatId);
    if (cat) {
      setZIndex(cat.zIndexDefault);
    }
  };

  // Validación y normalización técnica del sprite (512x512, transparencia)
  const handleFileChange = (file: File) => {
    setValidationError(null);

    if (!['image/png', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      setValidationError('Solo se admiten archivos PNG o WebP con canal de transparencia.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setValidationError('El archivo excede el límite máximo de 2 MB.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // Normalización automática en lienzo 512x512 si las dimensiones son distintas
      if (img.width !== 512 || img.height !== 512) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 512, 512);
          const scale = Math.min(512 / img.width, 512 / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          const offsetX = (512 - drawW) / 2;
          const offsetY = (512 - drawH) / 2;
          ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
          canvas.toBlob((blob) => {
            if (blob) {
              const normalizedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".png", { type: 'image/png' });
              setSelectedFile(normalizedFile);
              setPreviewUrl(canvas.toDataURL('image/png'));
            }
          }, 'image/png');
        }
      } else {
        setSelectedFile(file);
        setPreviewUrl(objectUrl);
      }
    };
    img.src = objectUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!initialAsset && !selectedFile) {
      setValidationError('Debe adjuntar el archivo gráfico del sprite.');
      return;
    }

    const tags = tagsString
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    try {
      setIsSubmitting(true);
      await onSubmit(
        {
          name,
          categoryId,
          zIndex,
          tags,
          supportsTint,
          isDefault,
        },
        selectedFile
      );
      onClose();
    } catch (err: any) {
      setValidationError(err.message || 'Error al guardar el activo');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  return (
    <div className="platform-skin fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay-scrim)] backdrop-blur-[2px] p-4">
      <div className="tactile-panel max-w-4xl w-full overflow-hidden flex flex-col md:flex-row">
        {/* Columna Izquierda: Previsualizador Toonix en Vivo */}
        <div className="md:w-5/12 bg-[var(--panel-inset-bg)] p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[var(--panel-border-soft)]">
          <ToonixPreviewer
            spritePreviewUrl={previewUrl}
            zIndex={zIndex}
            categoryCode={selectedCategory?.code}
            width={280}
            height={280}
          />
          <p className="text-xs text-[var(--text-soft)] text-center mt-3">
            Comprobación visual de encaje anatómico del avatar.
          </p>
        </div>

        {/* Columna Derecha: Formulario */}
        <div className="md:w-7/12 p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl text-[var(--text-main)]">
                {initialAsset ? 'Editar Activo Cosmético' : 'Registrar Nuevo Activo 2D'}
              </h3>
              <button onClick={onClose} className="icon-close-x-btn">✕</button>
            </div>

            {validationError && (
              <div className="mb-4 p-3 bg-[var(--accent-crimson-soft)] border-[3px] border-[var(--accent-crimson)] text-[var(--accent-crimson)] text-xs rounded-[10px_2px_10px_2px]">
                ⚠️ {validationError}
              </div>
            )}

            <form id="asset-form" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-soft)] uppercase mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Gorra Curva Roja"
                  className="w-full bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[10px_2px_10px_2px] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-dim)] outline-none focus:border-[var(--primary-border)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-soft)] uppercase mb-1">Categoría (7 Ranuras)</label>
                  <select
                    value={categoryId}
                    onChange={handleCategoryChange}
                    className="w-full bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[10px_2px_10px_2px] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-dim)] outline-none focus:border-[var(--primary-border)]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-soft)] uppercase mb-1">Z-Index (Profundidad)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    value={zIndex}
                    onChange={(e) => setZIndex(Number(e.target.value))}
                    className="w-full bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[10px_2px_10px_2px] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-dim)] outline-none focus:border-[var(--primary-border)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-soft)] uppercase mb-1">Etiquetas (Separadas por comas)</label>
                <input
                  type="text"
                  value={tagsString}
                  onChange={(e) => setTagsString(e.target.value)}
                  placeholder="sombrero, rojo, urbano"
                  className="w-full bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)] rounded-[10px_2px_10px_2px] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-dim)] outline-none focus:border-[var(--primary-border)]"
                />
              </div>

              <div className="flex gap-4 items-center">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[var(--text-main)]">
                  <input
                    type="checkbox"
                    checked={supportsTint}
                    onChange={(e) => setSupportsTint(e.target.checked)}
                    className="rounded accent-[var(--primary-mid)]"
                  />
                  Soporta Tinte Dinámico RGB
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-soft)] uppercase mb-1">
                  Sprite 2D ({initialAsset ? 'Opcional si no se reemplaza' : 'Requerido: 512x512 PNG/WebP'})
                </label>
                <input
                  type="file"
                  accept="image/png,image/webp"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFileChange(e.target.files[0]);
                  }}
                  className="block w-full text-xs text-[var(--text-soft)] file:mr-4 file:py-2 file:px-4 file:rounded-[10px_2px_10px_2px] file:border-0 file:text-xs file:font-bold file:bg-[var(--panel-card-bg)] file:text-[var(--primary-border)] hover:file:bg-[var(--primary-soft)]"
                />
              </div>
            </form>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--panel-border-soft)]">
            <button
              type="button"
              onClick={onClose}
              className="tactile-btn-dark px-4 py-2 text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="asset-form"
              disabled={isSubmitting}
              className="tactile-btn-purple px-5 py-2 text-xs disabled:opacity-60"
            >
              {isSubmitting ? 'Guardando...' : initialAsset ? 'Guardar Cambios' : 'Registrar Activo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

