/** Sprite de luz gerado (GPT, B8-4): AVIF com trilha de alfa e WebP de reserva. Sempre decorativo. */
export function SpriteDeLuz({
  nome,
  avif,
  webp,
  largura,
  altura,
  sizes,
  className,
}: {
  nome: string;
  avif: number[];
  webp: number[];
  largura: number;
  altura: number;
  sizes: string;
  className: string;
}) {
  const fonte = (ext: string, ls: number[]) => ls.map((l) => `/painel/vega/${nome}-${l}.${ext} ${l}w`).join(', ');
  return (
    <picture>
      <source type="image/avif" srcSet={fonte('avif', avif)} sizes={sizes} />
      <img
        src={`/painel/vega/${nome}-${webp[0]}.webp`}
        srcSet={fonte('webp', webp)}
        sizes={sizes}
        alt=""
        className={className}
        width={largura}
        height={altura}
        decoding="async"
      />
    </picture>
  );
}
