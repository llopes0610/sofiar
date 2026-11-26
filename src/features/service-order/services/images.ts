/**
 * Compressão local de fotos antes de anexar à OS. As imagens nunca saem do aparelho.
 * Redimensiona para no máximo `maxSide` px e converte para JPEG.
 */
export async function compressImage(file: File, maxSide = 1280, quality = 0.72): Promise<{ dataUrl: string; width: number; height: number }> {
  if (!file.type.startsWith('image/')) throw new Error('Arquivo não é uma imagem.');

  let source: CanvasImageSource;
  let sw: number;
  let sh: number;
  try {
    // createImageBitmap respeita a orientação EXIF (fotos de celular "em pé").
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    source = bmp;
    sw = bmp.width;
    sh = bmp.height;
  } catch {
    const url = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      i.src = url;
    });
    URL.revokeObjectURL(url);
    source = img;
    sw = img.naturalWidth;
    sh = img.naturalHeight;
  }

  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const width = Math.max(1, Math.round(sw * scale));
  const height = Math.max(1, Math.round(sh * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível.');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  if ('close' in source && typeof source.close === 'function') source.close();
  return { dataUrl: canvas.toDataURL('image/jpeg', quality), width, height };
}
