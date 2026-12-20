interface GalleryItem {
  src: string;
  sourceUrl: string;
  alt: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  { src: "./img/gallery/pin1.jpg", sourceUrl: "https://es.pinterest.com/pin/995365955145635465/", alt: "Referencia de impresión 3D 1" },
  { src: "./img/gallery/pin2.jpg", sourceUrl: "https://es.pinterest.com/pin/540783867783058919/", alt: "Referencia de impresión 3D 2" },
  { src: "./img/gallery/pin3.jpg", sourceUrl: "https://i.pinimg.com/736x/eb/45/15/eb45151b185642c40def9338ab31feb2.jpg", alt: "Referencia de impresión 3D 3" },
  { src: "./img/gallery/pin4.jpg", sourceUrl: "https://es.pinterest.com/pin/546624473540625974/", alt: "Referencia de impresión 3D 4" },
  { src: "./img/gallery/pin5.jpg", sourceUrl: "https://i.pinimg.com/736x/ab/fb/f0/abfbf0236a232ce9aa19b5191a0e75f1.jpg", alt: "Referencia de impresión 3D 5" },
  { src: "./img/gallery/pin6.jpg", sourceUrl: "https://es.pinterest.com/pin/784541197623604862/", alt: "Referencia de impresión 3D 6" },
  { src: "./img/gallery/pin7.jpg", sourceUrl: "https://es.pinterest.com/pin/81487074503211787/", alt: "Referencia de impresión 3D 7" },
  { src: "./img/gallery/pin8.jpg", sourceUrl: "https://es.pinterest.com/pin/602215781442874611/", alt: "Referencia de impresión 3D 8" },
  { src: "./img/gallery/pin9.jpg", sourceUrl: "https://es.pinterest.com/pin/784541197623007984/", alt: "Referencia de impresión 3D 9" },
];

/**
 * Carrusel continuo e infinito (sin pasos ni retroceso al reiniciar).
 * Se pausa suavemente al pasar el mouse.
 */
export function ImageCarousel() {
  const loopItems = [...GALLERY_ITEMS, ...GALLERY_ITEMS];

  return (
    <div className="space-y-6">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-7">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Inspiración</h2>
      </div>

      <div className="marquee-viewport">
        <div className="marquee-track">
          {loopItems.map((item, idx) => (
            <article
              key={`${item.src}-${idx}`}
              className="shrink-0 w-[260px] sm:w-[300px] dark-glass p-2 group relative overflow-hidden"
            >
              <div className="relative overflow-hidden rounded-[20px] aspect-[4/5] bg-black/30">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/65 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-mono-tab font-medium text-white hover:bg-[#e04f16] transition-colors"
                >
                  Pinterest ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
