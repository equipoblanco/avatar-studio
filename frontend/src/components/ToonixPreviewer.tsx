import React from 'react';

/**
 * ==========================================================================================
 * TIPOS DE DATOS (TypeScript)
 * ==========================================================================================
 * Hemos añadido la opción 'none' a los tipos para permitir que el avatar 
 * no tenga ojos o boca (estado vacío por defecto).
 */
export type EyeStyle = 'none' | 'classic' | 'cartoon' | 'wink' | 'happy' | 'angry' | 'star' | 'sleepy' | 'round';
export type MouthStyle = 'none' | 'neutral' | 'smile' | 'teeth' | 'open' | 'smirk' | 'tongue' | 'frown' | 'laugh' | 'whistle' | 'cat' | 'fangs' | 'wavy';
export type BodyPatternType = 'none' | 'stripes' | 'dots' | 'checker' | 'stars' | 'camo' | 'hearts' | 'zigzag';

/**
 * ==========================================================================================
 * PROPIEDADES DEL COMPONENTE
 * ==========================================================================================
 * Son los "ajustes" que recibe este componente desde la página principal (Editor).
 */
interface ToonixPreviewerProps {
  baseImageUrl?: string;         // URL de la imagen del cuerpo base (ej: '/mango_base.png', '/mango_verde.png')
  skinColorHex?: string;         // Color de piel (mantenido por compatibilidad)
  bodyPattern?: BodyPatternType; // Patrón de la piel (mantenido por compatibilidad)
  eyesStyle?: EyeStyle;          // El estilo de ojos seleccionado (ej: 'classic' o 'none')
  mouthStyle?: MouthStyle;       // El estilo de boca seleccionado (ej: 'smile' o 'none')
  width?: number | string;       // Ancho del lienzo (por defecto 340px)
  height?: number | string;      // Alto del lienzo (por defecto 340px)
  showPedestal?: boolean;        // Si queremos mostrar la sombra en el suelo
  spritePreviewUrl?: string | null; // Vista previa de un sprite cosmético
  zIndex?: number;               // Capa z-index del sprite de vista previa
  categoryCode?: string;         // Código de categoría del sprite
}

/**
 * ==========================================================================================
 * COMPONENTE PRINCIPAL: ToonixPreviewer
 * ==========================================================================================
 * Este componente dibuja al Mango (Toonix) base y le superpone los ojos y la boca
 * seleccionados por el usuario, escalando proporcionalmente los rasgos faciales.
 */
export const ToonixPreviewer: React.FC<ToonixPreviewerProps> = ({
  baseImageUrl = '/mango_base.png',
  eyesStyle = 'none',  // Por defecto, el avatar no tiene ojos
  mouthStyle = 'none', // Por defecto, el avatar no tiene boca
  width = 340,
  height = 340,
  showPedestal = false,
  spritePreviewUrl,
  zIndex = 50,
}) => {
  // Escala proporcional basada en la resolución de referencia original (240px)
  const numericHeight = typeof height === 'number' ? height : (typeof width === 'number' ? width : 340);
  const facialScale = numericHeight / 240;

  return (
    /* 
      1. CONTENEDOR PRINCIPAL:
      - 'relative': Permite que los ojos y la boca se posicionen de forma absoluta respecto a esta caja.
      - 'select-none': Evita que el usuario seleccione la imagen como si fuera texto.
      - style: Aplica el ancho y alto dinámicos.
    */
    <div
      className="absolute inset-0 flex flex-col items-center justify-center relative select-none"
      style={{ zIndex: 10, width, height, maxWidth: '100%', maxHeight: '100%' }}
    >

      {/* 
        2. SOMBRA / PEDESTAL:
        - 'absolute bottom-2': Lo posiciona cerca del borde inferior.
        - 'blur-sm': Le da el efecto de difuminado para que parezca una sombra real.
        - z-index bajo: Al no tener z-index explícito, se queda al fondo.
      */}
      {showPedestal && (
        <div className="absolute bottom-2 w-48 h-8 bg-black/15 rounded-[100%] blur-sm pointer-events-none" />
      )}

      {/* 
        3. EL CUERPO DEL MANGO (Imagen Base Dinámica):
        - src: Carga la imagen base seleccionada (Maduro, Verde o Pintón).
        - 'relative z-10': Asegura que el cuerpo esté POR ENCIMA de la sombra.
        - 'object-contain': Evita que la imagen se deforme si el contenedor cambia de tamaño.
        - 'drop-shadow-sm': Le da un pequeño borde de sombra a la silueta.
      */}
      <img
        src={baseImageUrl || '/mango_base.png'}
        alt="Mango Base"
        className="relative z-10 w-full h-full object-contain drop-shadow-sm pointer-events-none select-none"
      />

      {/* 
        4. LOS OJOS (Renderizado Condicional):
        - Solo se dibujan si 'eyesStyle' NO es igual a 'none'.
        - 'absolute top-[38%]': Los coloca flotando al 38% de la altura del lienzo.
        - 'z-20': Asegura que se dibujen POR ENCIMA del cuerpo del Mango.
        - facialScale: Escala el tamaño y distancia de los ojos proporcionalmente a la resolución.
      */}
      {eyesStyle !== 'none' && (
        <div
          className="absolute top-[38%] z-20 flex justify-center w-full pointer-events-none"
          style={{ transform: `scale(${facialScale})`, transformOrigin: 'center center' }}
        >
          <div className="flex gap-12 justify-center">
            {/* Ojos Clásicos: Dos puntos negros */}
            {eyesStyle === 'classic' && (
              <><div className="w-3.5 h-3.5 bg-[#3E2723] rounded-full" /><div className="w-3.5 h-3.5 bg-[#3E2723] rounded-full" /></>
            )}
            {/* Ojos Felices: Dos arcos */}
            {eyesStyle === 'happy' && (
              <><div className="w-5 h-3 border-t-4 border-[#3E2723] rounded-t-full mt-2" /><div className="w-5 h-3 border-t-4 border-[#3E2723] rounded-t-full mt-2" /></>
            )}
            {/* Ojos Guiño: Un punto y un arco */}
            {eyesStyle === 'wink' && (
              <><div className="w-3.5 h-3.5 bg-[#3E2723] rounded-full mt-1" /><div className="w-5 h-3 border-t-4 border-[#3E2723] rounded-t-full mt-2" /></>
            )}
            {/* Ojos Redondos: Círculos blancos con pupila */}
            {eyesStyle === 'round' && (
              <>
                <div className="w-5 h-6 bg-white border-2 border-[#3E2723] rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-[#3E2723] rounded-full" />
                </div>
                <div className="w-5 h-6 bg-white border-2 border-[#3E2723] rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-[#3E2723] rounded-full" />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 
        5. LA BOCA (Renderizado Condicional):
        - Solo se dibuja si 'mouthStyle' NO es igual a 'none'.
        - 'absolute top-[48%]': La coloca justo debajo de los ojos.
        - 'z-20': Asegura que esté por encima del cuerpo.
        - facialScale: Escala el tamaño de la boca proporcionalmente a la resolución.
      */}
      {mouthStyle !== 'none' && (
        <div
          className="absolute top-[48%] z-20 flex justify-center w-full pointer-events-none"
          style={{ transform: `scale(${facialScale})`, transformOrigin: 'center center' }}
        >
          {/* Boca Neutra: Una línea recta */}
          {mouthStyle === 'neutral' && <div className="w-6 h-1 bg-[#3E2723] rounded-full" />}

          {/* Boca Sonrisa: Un arco */}
          {mouthStyle === 'smile' && <div className="w-8 h-4 border-b-4 border-[#3E2723] rounded-b-full" />}

          {/* Boca Abierta: Un óvalo */}
          {mouthStyle === 'open' && <div className="w-4 h-5 bg-[#3E2723] rounded-full" />}

          {/* Boca Gatito: El símbolo :3 */}
          {mouthStyle === 'cat' && <span className="text-sm font-black text-[#3E2723] tracking-tighter mt-1">:3</span>}
        </div>
      )}

      {/* 
        6. VISTA PREVIA DE ACTIVO (si se pasa spritePreviewUrl):
      */}
      {spritePreviewUrl && (
        <img
          src={spritePreviewUrl}
          alt="Vista previa de cosmético"
          style={{ zIndex }}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
        />
      )}

    </div>
  );
};