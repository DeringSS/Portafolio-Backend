const PRESETS_BY_FOLDER = {
  perfil: { maxWidth: 800, maxHeight: 800, quality: 0.84 },
  tecnologia: { maxWidth: 400, maxHeight: 400, quality: 0.85 },
  habilidad: { maxWidth: 400, maxHeight: 400, quality: 0.85 },
  educacion: { maxWidth: 400, maxHeight: 400, quality: 0.85 },
  proyecto: { maxWidth: 1280, maxHeight: 960, quality: 0.82 },
  general: { maxWidth: 1280, maxHeight: 960, quality: 0.82 },
};

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function canvasToWebpBlob(canvas, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/webp', quality);
  });
}

/**
 * Redimensiona y convierte imágenes a WebP en el navegador antes de subirlas.
 * Conserva GIFs animados sin modificar y devuelve el archivo original si ocurre
 * algún error o si el WebP resultante pesa más sin haber reducido dimensiones.
 */
export async function optimizeImageBeforeUpload(file, carpeta = 'general') {
  if (!(file instanceof File) || !file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }

  const preset = PRESETS_BY_FOLDER[carpeta] || PRESETS_BY_FOLDER.general;
  let bitmap = null;

  try {
    let source;
    let width;
    let height;

    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file);
      source = bitmap;
      width = bitmap.width;
      height = bitmap.height;
    } else {
      const img = await loadImageElement(file);
      source = img;
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
    }

    if (!width || !height) {
      return file;
    }

    const scale = Math.min(preset.maxWidth / width, preset.maxHeight / height, 1);
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));
    const wasResized = targetWidth < width || targetHeight < height;

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return file;
    }

    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
    const blob = await canvasToWebpBlob(canvas, preset.quality);

    if (!blob || blob.size === 0 || blob.type !== 'image/webp') {
      return file;
    }

    if (!wasResized && blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'imagen';
    return new File([blob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      bitmap.close();
    }
  }
}
