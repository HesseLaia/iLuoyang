import { withBasePath } from '../lib/site-path';
import { brushArtwork } from './brush-artwork';

export default function BrushTitle({ text, textOnly = false }: { text: string; textOnly?: boolean }) {
  const art = textOnly ? undefined : brushArtwork[text];
  if (!art) return <span className="brush-title-fallback" style={{ fontSize: `min(1em, ${92 / text.length}cqw)` }}>{text}</span>;

  const { image, sheetWidth, sheetHeight, x, y, width, height } = art;
  return <span className="brush-title-art" role="img" aria-label={text} style={{
    aspectRatio: width / height,
    backgroundImage: `url("${withBasePath('/titles/' + image)}")`,
    backgroundSize: `${sheetWidth / width * 100}% ${sheetHeight / height * 100}%`,
    backgroundPosition: `${sheetWidth === width ? 0 : x / (sheetWidth - width) * 100}% ${sheetHeight === height ? 0 : y / (sheetHeight - height) * 100}%`,
    width: `${width / height}em`,
  }} />;
}
