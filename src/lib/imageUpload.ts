export const MAX_CMS_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

const RASTER_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export function validateCmsImageFile(
  file: { name: string; type: string; size: number },
  allowSvg = false,
): { valid: true } | { valid: false; reason: string } {
  const allowed: string[] = allowSvg ? [...RASTER_MIMES, 'image/svg+xml'] : [...RASTER_MIMES];
  if (!allowed.includes(file.type)) {
    return {
      valid: false,
      reason: allowSvg
        ? `Formato não suportado (${file.name}). Utilize SVG, PNG, JPEG ou WebP.`
        : `Formato não suportado (${file.name}). Utilize apenas JPEG, PNG ou WebP.`,
    };
  }
  if (file.size <= 0) {
    return { valid: false, reason: `O ficheiro ${file.name} está vazio.` };
  }
  if (file.size > MAX_CMS_IMAGE_BYTES) {
    return {
      valid: false,
      reason: `O ficheiro ${file.name} excede o limite de 8 MB.`,
    };
  }
  return { valid: true };
}

export function sanitizeSvgText(svgText: string): { safe: true } | { safe: false; reason: string } {
  const trimmed = svgText.trim();
  if (!trimmed.toLowerCase().includes('<svg')) {
    return { safe: false, reason: 'O ficheiro SVG selecionado não contém um elemento <svg> válido.' };
  }
  if (/<script[\s>]/i.test(trimmed)) {
    return { safe: false, reason: 'SVG rejeitado por segurança: contém elemento <script>.' };
  }
  if (/javascript:/i.test(trimmed)) {
    return { safe: false, reason: 'SVG rejeitado por segurança: contém referência javascript:.' };
  }
  if (/\son[a-z]+\s*=/i.test(trimmed)) {
    return { safe: false, reason: 'SVG rejeitado por segurança: contém atributos de evento inline.' };
  }
  return { safe: true };
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Não foi possível ler o ficheiro selecionado.'));
    reader.readAsText(file, 'utf-8');
  });
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível descodificar a imagem selecionada.'));
    };
    img.src = url;
  });
}

export async function processUploadedImage(
  file: File,
  options: {
    maxWidth?: number;
    quality?: number;
    allowSvg?: boolean;
    preserveAlpha?: boolean;
  } = {},
): Promise<string> {
  const { maxWidth = 1400, quality = 0.82, allowSvg = false, preserveAlpha = false } = options;

  const check = validateCmsImageFile(file, allowSvg);
  if (!check.valid) {
    throw new Error(check.reason);
  }

  if (file.type === 'image/svg+xml') {
    const text = await readFileAsText(file);
    const safeCheck = sanitizeSvgText(text);
    if (!safeCheck.safe) {
      throw new Error(safeCheck.reason);
    }
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return `data:image/svg+xml;base64,${btoa(binary)}`;
  }

  const img = await loadImageElement(file);
  const ratio = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const targetW = Math.max(1, Math.round(img.naturalWidth * ratio));
  const targetH = Math.max(1, Math.round(img.naturalHeight * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('O navegador não suporta processamento de imagem em canvas.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const outputMime =
    preserveAlpha && (file.type === 'image/png' || file.type === 'image/webp')
      ? 'image/png'
      : 'image/jpeg';

  return canvas.toDataURL(outputMime, quality);
}
