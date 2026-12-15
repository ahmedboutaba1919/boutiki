"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Sparkles,
  RotateCcw,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  Wand2,
  Check,
  Loader2,
  Eye,
  Crop,
  Sliders,
  X,
  ZoomIn,
  Tag,
  Shield,
  SunMedium,
  Focus,
  Image as ImageIcon,
  Layers,
  Smartphone,
  ShoppingBag,
  Star,
  Store as StoreIcon,
  Upload,
  Move,
  Crosshair,
  Eraser,
  Ban,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getStoreUniverse } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import {
  PHOTO_STUDIO_BACKGROUNDS,
  PHOTO_STUDIO_SECTORS,
  STUDIO_COLOR_BACKDROPS,
  drawStudioColorBackdrop,
  mapUniverseToPhotoSector,
  type PhotoStudioBackground,
} from "@/lib/photo-studio-backgrounds";

interface PhotoEnhancerModalProps {
  imageUrl: string | null;
  defaultWatermark?: string;
  storeUniverse?: string | null;
  storePrimaryColor?: string | null;
  productCategoryName?: string | null;
  productName?: string;
  productPrice?: number;
  productComparePrice?: number | null;
  productBadge?: string | null;
  onClose: () => void;
  onSaved: (newUrl: string) => void;
}

type AspectMode = "original" | "1:1" | "4:5" | "4:3" | "9:16";
type StudioTab = "backgrounds" | "presets" | "adjust" | "crop" | "badge";
type PreviewMode = "studio" | "site_grid" | "site_detail";
type BgApplyMode = "cutout" | "frame";
type BadgeStyle = "gold" | "promo" | "dark" | "light" | "emerald";
type BadgeCorner = "tl" | "tr" | "bl" | "br";

interface Adjustments {
  brightness: number;
  contrast: number;
  shadows: number;
  saturation: number;
  warmth: number;
  sharpness: number;
  vignette: number;
  bokeh: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  zoom: number;
  offsetX: number;
  offsetY: number;
  aspect: AspectMode;
  /** "none" | photo backdrop id | color backdrop id | "custom_bg" */
  backgroundId: string;
  bgApplyMode: BgApplyMode;
  cutoutTolerance: number; // 10 to 80
  cutoutFeather: number; // 0 to 20 (tight default = razor-sharp edge)
  /** Interactive product installation on the background (cutout mode) */
  productScale: number; // 35 to 115 (% of min canvas dimension)
  productX: number; // 10 to 90 (% of canvas width)
  /** Bottom resting Y in % of canvas height (null = auto-snap onto podium surface!) */
  productBottomY: number | null;
  /** Ambient lighting & color compatibility with background (0..100) */
  bgHarmonize: number;
  /** Grounded contact + diffused studio shadow strength (0..100) */
  bgShadow: number;
  framePadding: number; // 3 to 18 (%)
  frameRadius: number; // 0 to 32
  badgeText: string;
  badgeStyle: BadgeStyle;
  badgeCorner: BadgeCorner;
  watermarkText: string;
  watermarkOpacity: number;
}

const DEFAULT_ADJUSTMENTS: Adjustments = {
  brightness: 0,
  contrast: 0,
  shadows: 0,
  saturation: 0,
  warmth: 0,
  sharpness: 0,
  vignette: 0,
  bokeh: 0,
  rotation: 0,
  flipH: false,
  flipV: false,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  aspect: "original",
  backgroundId: "none",
  bgApplyMode: "cutout",
  cutoutTolerance: 34,
  cutoutFeather: 4,
  productScale: 72,
  productX: 50,
  productBottomY: null,
  bgHarmonize: 60,
  bgShadow: 72,
  framePadding: 9,
  frameRadius: 18,
  badgeText: "",
  badgeStyle: "gold",
  badgeCorner: "tl",
  watermarkText: "",
  watermarkOpacity: 45,
};

interface StudioPreset {
  id: string;
  label: string;
  emoji: string;
  desc: string;
  values: Partial<Adjustments>;
}

const STUDIO_PRESETS: StudioPreset[] = [
  {
    id: "original",
    label: "Original",
    emoji: "↺",
    desc: "Sans filtre",
    values: {
      brightness: 0,
      contrast: 0,
      shadows: 0,
      saturation: 0,
      warmth: 0,
      sharpness: 0,
      vignette: 0,
      bokeh: 0,
    },
  },
  {
    id: "auto_pro",
    label: "Auto Pro",
    emoji: "✨",
    desc: "Équilibré & net",
    values: {
      brightness: 8,
      contrast: 12,
      shadows: 14,
      saturation: 12,
      warmth: 3,
      sharpness: 45,
      vignette: 8,
      bokeh: 0,
    },
  },
  {
    id: "studio_bright",
    label: "Studio Clair",
    emoji: "☀️",
    desc: "Lumineux & pur",
    values: {
      brightness: 16,
      contrast: 10,
      shadows: 24,
      saturation: 10,
      warmth: -4,
      sharpness: 40,
      vignette: 0,
      bokeh: 0,
    },
  },
  {
    id: "luxe_contrast",
    label: "Luxe Noir",
    emoji: "🖤",
    desc: "Parfums & bijoux",
    values: {
      brightness: -3,
      contrast: 26,
      shadows: -6,
      saturation: 10,
      warmth: 9,
      sharpness: 55,
      vignette: 24,
      bokeh: 0,
    },
  },
  {
    id: "hd_crisp",
    label: "Ultra HD",
    emoji: "💎",
    desc: "Détails nets",
    values: {
      brightness: 5,
      contrast: 18,
      shadows: 12,
      saturation: 8,
      warmth: 0,
      sharpness: 75,
      vignette: 8,
      bokeh: 0,
    },
  },
  {
    id: "vibrant_pop",
    label: "Couleurs Vives",
    emoji: "🔥",
    desc: "Mode & artisanat",
    values: {
      brightness: 6,
      contrast: 15,
      shadows: 10,
      saturation: 30,
      warmth: 5,
      sharpness: 38,
      vignette: 6,
      bokeh: 0,
    },
  },
  {
    id: "soft_editorial",
    label: "Beauté Doux",
    emoji: "🌸",
    desc: "Cosmétiques & déco",
    values: {
      brightness: 11,
      contrast: 4,
      shadows: 20,
      saturation: 6,
      warmth: 10,
      sharpness: 25,
      vignette: 10,
      bokeh: 0,
    },
  },
  {
    id: "golden_hour",
    label: "Or Chaud",
    emoji: "🌅",
    desc: "Éclat doré",
    values: {
      brightness: 7,
      contrast: 12,
      shadows: 12,
      saturation: 18,
      warmth: 22,
      sharpness: 35,
      vignette: 14,
      bokeh: 0,
    },
  },
  {
    id: "cool_pure",
    label: "Frais & Pur",
    emoji: "❄️",
    desc: "Tech & argent",
    values: {
      brightness: 10,
      contrast: 14,
      shadows: 10,
      saturation: 4,
      warmth: -16,
      sharpness: 50,
      vignette: 6,
      bokeh: 0,
    },
  },
  {
    id: "mono_chic",
    label: "Noir & Blanc",
    emoji: "🎞️",
    desc: "Haute couture",
    values: {
      brightness: 4,
      contrast: 26,
      shadows: 6,
      saturation: -100,
      warmth: 0,
      sharpness: 52,
      vignette: 22,
      bokeh: 0,
    },
  },
];

const QUICK_BADGES = [
  "",
  "NOUVEAU",
  "PROMO",
  "-20%",
  "-30%",
  "BESTSELLER",
  "ÉDITION LIMITÉE",
  "FAIT MAIN",
  "LIVRAISON GRATUITE",
];

const BADGE_STYLES: {
  id: BadgeStyle;
  label: string;
  bg: string;
  fg: string;
}[] = [
  { id: "gold", label: "Or Luxe", bg: "#D8B35C", fg: "#120E09" },
  { id: "promo", label: "Rouge Promo", bg: "#E11D48", fg: "#FFFFFF" },
  { id: "dark", label: "Noir Pur", bg: "#0F172A", fg: "#FFFFFF" },
  { id: "light", label: "Blanc Pur", bg: "#FFFFFF", fg: "#0F172A" },
  { id: "emerald", label: "Émeraude", bg: "#059669", fg: "#FFFFFF" },
];

interface CutoutBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  baseMinX: number;
  baseMaxX: number;
}

/**
 * Edge-connected flood-fill background cutout with anti-halo edge defringing
 * and tight bounding-box detection so the product sits cleanly and sharply on the podium.
 */
function applyEdgeBackgroundCutout(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tolerance: number,
  feather: number,
  ambientRgb: [number, number, number]
): CutoutBounds {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const samples: [number, number, number][] = [];
  const samplePatch = (sx: number, sy: number) => {
    let r = 0,
      g = 0,
      b = 0,
      cnt = 0;
    for (let y = sy; y < Math.min(h, sy + 6); y++) {
      for (let x = sx; x < Math.min(w, sx + 6); x++) {
        const i = (y * w + x) * 4;
        r += d[i];
        g += d[i + 1];
        b += d[i + 2];
        cnt++;
      }
    }
    if (cnt > 0) samples.push([r / cnt, g / cnt, b / cnt]);
  };

  samplePatch(0, 0);
  samplePatch(Math.max(0, w - 6), 0);
  samplePatch(0, Math.max(0, h - 6));
  samplePatch(Math.max(0, w - 6), Math.max(0, h - 6));
  // Also sample top-center edge for typical studio backdrops
  samplePatch(Math.floor(w / 2) - 3, 0);

  const colorDist = (idx: number) => {
    const r = d[idx];
    const g = d[idx + 1];
    const b = d[idx + 2];
    let minD = 999;
    for (let s = 0; s < samples.length; s++) {
      const dr = r - samples[s][0];
      const dg = g - samples[s][1];
      const db = b - samples[s][2];
      const dist = Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11);
      if (dist < minD) minD = dist;
    }
    return minD;
  };

  const hardLimit = tolerance * 1.42;
  const softLimit = hardLimit + Math.max(2, feather * 1.35);
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const pushBorder = (x: number, y: number) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    if (colorDist(pos * 4) <= softLimit) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    pushBorder(x, 0);
    pushBorder(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushBorder(0, y);
    pushBorder(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;
    const dist = colorDist(idx);

    if (dist <= hardLimit) {
      d[idx + 3] = 0;
    } else if (dist < softLimit) {
      const ratio = (dist - hardLimit) / Math.max(1, softLimit - hardLimit);
      // Smooth S-curve alpha for crisp anti-aliased edge
      const smooth = ratio * ratio * (3 - 2 * ratio);
      d[idx + 3] = Math.round(d[idx + 3] * smooth);
      // Anti-halo edge decontamination: softly harmonize semi-transparent fringe with new backdrop
      const blend = (1 - smooth) * 0.45;
      d[idx] = Math.round(d[idx] * (1 - blend) + ambientRgb[0] * blend);
      d[idx + 1] = Math.round(d[idx + 1] * (1 - blend) + ambientRgb[1] * blend);
      d[idx + 2] = Math.round(d[idx + 2] * (1 - blend) + ambientRgb[2] * blend);
    }

    const x = pos % w;
    const y = (pos - x) / w;

    if (x > 0) {
      const n = pos - 1;
      if (!visited[n] && colorDist(n * 4) <= softLimit) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x < w - 1) {
      const n = pos + 1;
      if (!visited[n] && colorDist(n * 4) <= softLimit) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = pos - w;
      if (!visited[n] && colorDist(n * 4) <= softLimit) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y < h - 1) {
      const n = pos + w;
      if (!visited[n] && colorDist(n * 4) <= softLimit) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Secondary 1px edge decontamination for opaque pixels directly touching transparent pixels
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const pos = y * w + x;
      const idx = pos * 4;
      if (d[idx + 3] < 200) continue;
      const touchesTransparent =
        d[(pos - 1) * 4 + 3] < 30 ||
        d[(pos + 1) * 4 + 3] < 30 ||
        d[(pos - w) * 4 + 3] < 30 ||
        d[(pos + w) * 4 + 3] < 30;
      if (touchesTransparent) {
        const edgeBlend = 0.22;
        d[idx] = Math.round(d[idx] * (1 - edgeBlend) + ambientRgb[0] * edgeBlend);
        d[idx + 1] = Math.round(
          d[idx + 1] * (1 - edgeBlend) + ambientRgb[1] * edgeBlend
        );
        d[idx + 2] = Math.round(
          d[idx + 2] * (1 - edgeBlend) + ambientRgb[2] * edgeBlend
        );
      }
    }
  }

  // Detect tight bounding box of the real product pixels
  let minX = w,
    minY = h,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 35) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = w - 1;
    maxY = h - 1;
  }

  // Detect the footprint width along the bottom 8% of the product for accurate contact shadow
  const baseBandTop = Math.max(minY, maxY - Math.max(4, Math.round((maxY - minY) * 0.08)));
  let baseMinX = maxX;
  let baseMaxX = minX;
  for (let y = baseBandTop; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (d[(y * w + x) * 4 + 3] > 50) {
        if (x < baseMinX) baseMinX = x;
        if (x > baseMaxX) baseMaxX = x;
      }
    }
  }
  if (baseMaxX <= baseMinX) {
    baseMinX = minX;
    baseMaxX = maxX;
  }

  ctx.putImageData(imgData, 0, 0);
  return { minX, minY, maxX, maxY, baseMinX, baseMaxX };
}

/**
 * Alpha-aware HD sharpening kernel: sharpens ONLY opaque interior pixels
 * so the product looks razor-sharp with ZERO blur and ZERO edge ringing artifacts.
 */
function applySharpnessKernel(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount: number
) {
  if (amount <= 0) return;
  const strength = (amount / 100) * 0.68;
  const srcData = ctx.getImageData(0, 0, width, height);
  const src = srcData.data;
  const out = new Uint8ClampedArray(src.length);
  out.set(src);

  const center = 1 + 4 * strength;
  const edge = -strength;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;
      if (src[i + 3] < 245) continue;

      const top = ((y - 1) * width + x) * 4;
      const bottom = ((y + 1) * width + x) * 4;
      const left = (y * width + (x - 1)) * 4;
      const right = (y * width + (x + 1)) * 4;

      // Skip border pixels touching transparency so cutout edges remain clean
      if (
        src[top + 3] < 245 ||
        src[bottom + 3] < 245 ||
        src[left + 3] < 245 ||
        src[right + 3] < 245
      ) {
        continue;
      }

      for (let c = 0; c < 3; c++) {
        const val =
          src[i + c] * center +
          (src[top + c] + src[bottom + c] + src[left + c] + src[right + c]) *
            edge;
        out[i + c] = val < 0 ? 0 : val > 255 ? 255 : val;
      }
    }
  }

  srcData.data.set(out);
  ctx.putImageData(srcData, 0, 0);
}

function applyShadowLift(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  shadows: number
) {
  if (shadows === 0) return;
  const imgData = ctx.getImageData(0, 0, width, height);
  const d = imgData.data;
  const factor = shadows / 100;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const weight = Math.pow(1 - lum, 1.8);
    const delta = factor * 75 * weight;
    d[i] = Math.min(255, Math.max(0, r + delta));
    d[i + 1] = Math.min(255, Math.max(0, g + delta));
    d[i + 2] = Math.min(255, Math.max(0, b + delta));
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Automatically harmonizes the product's ambient color, contrast, and subtle ground bounce light
 * so it feels natively photographed inside the selected studio background.
 */
function applyProductLightHarmony(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ambientRgb: [number, number, number],
  lightTemp: "warm" | "neutral" | "cool",
  isDarkBg: boolean,
  strength: number
) {
  if (strength <= 0) return;
  const k = strength / 100;

  ctx.save();
  ctx.globalCompositeOperation = "source-atop";

  // 1. Subtle ambient environment color bounce (bottom-up reflection from the podium surface)
  const bounceGrad = ctx.createLinearGradient(0, h * 0.45, 0, h);
  bounceGrad.addColorStop(0, "rgba(0,0,0,0)");
  bounceGrad.addColorStop(
    1,
    `rgba(${ambientRgb[0]}, ${ambientRgb[1]}, ${ambientRgb[2]}, ${(0.22 * k).toFixed(3)})`
  );
  ctx.fillStyle = bounceGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Subtle directional studio light temperature wash
  if (lightTemp === "warm") {
    ctx.fillStyle = `rgba(255, 206, 138, ${(0.095 * k).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  } else if (lightTemp === "cool") {
    ctx.fillStyle = `rgba(175, 218, 255, ${(0.08 * k).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // 3. On dark luxury backdrops, add subtle ambient depth shading at the base so product isn't glaringly bright
  if (isDarkBg) {
    const darkGrad = ctx.createLinearGradient(0, 0, 0, h);
    darkGrad.addColorStop(0, `rgba(255,255,255,${(0.04 * k).toFixed(3)})`);
    darkGrad.addColorStop(0.55, "rgba(0,0,0,0)");
    darkGrad.addColorStop(1, `rgba(0,0,0,${(0.24 * k).toFixed(3)})`);
    ctx.fillStyle = darkGrad;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverPhotoBackground(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement,
  outW: number,
  outH: number,
  photoBg?: PhotoStudioBackground | null
) {
  const scale = Math.max(
    outW / Math.max(1, bgImg.naturalWidth),
    outH / Math.max(1, bgImg.naturalHeight)
  );
  const drawW = bgImg.naturalWidth * scale;
  const drawH = bgImg.naturalHeight * scale;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (photoBg?.photoFilter) {
    ctx.filter = photoBg.photoFilter;
  }
  if (photoBg?.flipBg) {
    ctx.translate(outW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(bgImg, (outW - drawW) / 2, (outH - drawH) / 2, drawW, drawH);
  ctx.restore();

  if (photoBg?.tintColor) {
    ctx.save();
    ctx.fillStyle = photoBg.tintColor;
    ctx.fillRect(0, 0, outW, outH);
    ctx.restore();
  }
}

function renderEnhancedCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  adj: Adjustments,
  maxDimension: number,
  showOriginal: boolean,
  bgImageMap: Map<string, HTMLImageElement>,
  customBgImg: HTMLImageElement | null
) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const isRotatedSideways =
    !showOriginal && (adj.rotation === 90 || adj.rotation === 270);
  const srcW = isRotatedSideways ? img.naturalHeight : img.naturalWidth;
  const srcH = isRotatedSideways ? img.naturalWidth : img.naturalHeight;

  let targetRatio = srcW / srcH;
  if (!showOriginal) {
    if (adj.aspect === "1:1") targetRatio = 1;
    else if (adj.aspect === "4:5") targetRatio = 4 / 5;
    else if (adj.aspect === "4:3") targetRatio = 4 / 3;
    else if (adj.aspect === "9:16") targetRatio = 9 / 16;
  }

  let outW = maxDimension;
  let outH = Math.round(maxDimension / targetRatio);
  if (outH > maxDimension) {
    outH = maxDimension;
    outW = Math.round(maxDimension * targetRatio);
  }

  canvas.width = Math.max(1, outW);
  canvas.height = Math.max(1, outH);
  ctx.clearRect(0, 0, outW, outH);

  const isTransparentBg = !showOriginal && adj.backgroundId === "transparent";
  const isCustomBg =
    !showOriginal && adj.backgroundId === "custom_bg" && Boolean(customBgImg);
  const selectedPhotoBg =
    !showOriginal && !isCustomBg && !isTransparentBg
      ? PHOTO_STUDIO_BACKGROUNDS.find((b) => b.id === adj.backgroundId) || null
      : null;
  const selectedColorBg =
    !showOriginal && !isCustomBg && !isTransparentBg && !selectedPhotoBg
      ? STUDIO_COLOR_BACKDROPS.find((c) => c.id === adj.backgroundId) || null
      : null;

  const hasBg =
    Boolean(selectedPhotoBg) ||
    Boolean(selectedColorBg) ||
    isCustomBg ||
    isTransparentBg;
  const isDarkBg = selectedPhotoBg
    ? selectedPhotoBg.mode === "dark"
    : selectedColorBg
      ? selectedColorBg.mode === "dark"
      : false;
  const ambientRgb: [number, number, number] = selectedPhotoBg
    ? selectedPhotoBg.ambientRgb
    : selectedColorBg
      ? selectedColorBg.ambientRgb
      : [235, 235, 235];
  const lightTemp: "warm" | "neutral" | "cool" = selectedPhotoBg
    ? selectedPhotoBg.lightTemp
    : selectedColorBg
      ? selectedColorBg.lightTemp
      : "neutral";
  const defaultPodiumY = isTransparentBg
    ? 0.84
    : selectedPhotoBg
      ? selectedPhotoBg.podiumY
      : 0.78;

  const isFrameMode = hasBg && !isTransparentBg && adj.bgApplyMode === "frame";
  const isCutoutMode = isTransparentBg || (hasBg && adj.bgApplyMode === "cutout");

  // 1. Draw Background (Real Studio Photo / Pure Studio Color / Custom Uploaded Photo / Transparent PNG)
  if (!isTransparentBg) {
    if (isCustomBg && customBgImg) {
      drawCoverPhotoBackground(ctx, customBgImg, outW, outH, null);
    } else if (selectedPhotoBg) {
      const loadedBg = bgImageMap.get(selectedPhotoBg.imageUrl);
      if (loadedBg && loadedBg.complete && loadedBg.naturalWidth > 0) {
        drawCoverPhotoBackground(ctx, loadedBg, outW, outH, selectedPhotoBg);
      } else {
        ctx.fillStyle = selectedPhotoBg.mode === "dark" ? "#121318" : "#F3EFEA";
        ctx.fillRect(0, 0, outW, outH);
      }
    } else if (selectedColorBg) {
      drawStudioColorBackdrop(ctx, outW, outH, selectedColorBg);
    }
  }

  // 2. Render Product at FULL CRISP HD RESOLUTION
  if (isCutoutMode && hasBg) {
    // Render product into a clean crisp working buffer proportional to output resolution
    const workMax = Math.max(outW, outH);
    const prodRatio = srcW / Math.max(1, srcH);
    let pW = workMax;
    let pH = Math.round(workMax / prodRatio);
    if (pH > workMax) {
      pH = workMax;
      pW = Math.round(workMax * prodRatio);
    }
    // Never upscale past natural resolution in working buffer (prevents artificial blur)
    const capScale = Math.min(1, srcW / Math.max(1, pW), srcH / Math.max(1, pH));
    pW = Math.max(1, Math.round(pW * capScale));
    pH = Math.max(1, Math.round(pH * capScale));

    const prodCanvas = document.createElement("canvas");
    prodCanvas.width = pW;
    prodCanvas.height = pH;
    const pCtx = prodCanvas.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return;

    pCtx.imageSmoothingEnabled = true;
    pCtx.imageSmoothingQuality = "high";

    pCtx.save();
    // Auto-slightly richer contrast on dark backgrounds for seamless compatibility
    const autoContrastBoost = isDarkBg ? Math.round((adj.bgHarmonize / 100) * 8) : 0;
    const b = 100 + adj.brightness;
    const c = 100 + adj.contrast + autoContrastBoost;
    const s = Math.max(0, 100 + adj.saturation);
    pCtx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;

    pCtx.translate(pW / 2, pH / 2);
    if (adj.rotation) pCtx.rotate((adj.rotation * Math.PI) / 180);
    pCtx.scale(adj.flipH ? -1 : 1, adj.flipV ? -1 : 1);

    const baseScale = Math.min(pW / srcW, pH / srcH);
    const drawW = img.naturalWidth * baseScale;
    const drawH = img.naturalHeight * baseScale;
    pCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    pCtx.restore();

    // Clean cutout + edge defringing + exact product bounding box detection
    const bounds = applyEdgeBackgroundCutout(
      pCtx,
      pW,
      pH,
      adj.cutoutTolerance,
      adj.cutoutFeather,
      ambientRgb
    );

    if (adj.shadows !== 0) {
      applyShadowLift(pCtx, pW, pH, adj.shadows);
    }

    if (adj.warmth !== 0) {
      pCtx.save();
      pCtx.globalCompositeOperation = "source-atop";
      const alpha = (Math.abs(adj.warmth) / 35) * 0.16;
      pCtx.fillStyle =
        adj.warmth > 0
          ? `rgba(255, 178, 72, ${alpha})`
          : `rgba(88, 172, 255, ${alpha})`;
      pCtx.fillRect(0, 0, pW, pH);
      pCtx.restore();
    }

    // Automatic ambient light & bounce harmonization with the selected studio background
    if (!isTransparentBg) {
      applyProductLightHarmony(
        pCtx,
        pW,
        pH,
        ambientRgb,
        lightTemp,
        isDarkBg,
        adj.bgHarmonize
      );
    }

    // Automatic HD micro-clarity sharpening so the product is ALWAYS crisp & never blurry
    const effectiveSharpness = Math.max(24, adj.sharpness);
    applySharpnessKernel(pCtx, pW, pH, effectiveSharpness);

    // Compute exact cropped product placement on the studio backdrop podium
    const cropW = Math.max(1, bounds.maxX - bounds.minX + 1);
    const cropH = Math.max(1, bounds.maxY - bounds.minY + 1);
    const targetBox = Math.min(outW, outH) * (adj.productScale / 100);
    const placeScale = Math.min(targetBox / cropW, targetBox / cropH);
    const placedW = Math.round(cropW * placeScale);
    const placedH = Math.round(cropH * placeScale);

    const centerX = Math.round((adj.productX / 100) * outW);
    const bottomY = Math.round(
      ((adj.productBottomY !== null
        ? adj.productBottomY / 100
        : defaultPodiumY) *
        outH)
    );
    const destX = Math.round(centerX - placedW / 2);
    const destY = Math.round(bottomY - placedH);

    // Realistic 2-layer grounded studio shadow right under the product's detected base
    if (!isTransparentBg && adj.bgShadow > 0) {
      const shStrength = adj.bgShadow / 100;
      const baseRatioW =
        Math.max(1, bounds.baseMaxX - bounds.baseMinX + 1) / cropW;
      const baseCenterOffset =
        ((bounds.baseMinX + bounds.baseMaxX) / 2 -
          (bounds.minX + bounds.maxX) / 2) *
        placeScale;
      const shadowCX = centerX + baseCenterOffset;
      const shadowBaseW = Math.max(placedW * 0.28, placedW * baseRatioW * 0.62);

      // Layer A: Soft wide diffused ground shadow
      ctx.save();
      const wideR = shadowBaseW * 1.18;
      const wideH = Math.max(6, Math.round(outH * 0.036));
      const wideGrad = ctx.createRadialGradient(
        shadowCX,
        bottomY + Math.round(outH * 0.004),
        wideR * 0.06,
        shadowCX,
        bottomY + Math.round(outH * 0.004),
        wideR
      );
      wideGrad.addColorStop(
        0,
        `rgba(0, 0, 0, ${(isDarkBg ? 0.68 : 0.30) * shStrength})`
      );
      wideGrad.addColorStop(
        0.55,
        `rgba(0, 0, 0, ${(isDarkBg ? 0.30 : 0.12) * shStrength})`
      );
      wideGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.translate(shadowCX, bottomY + Math.round(outH * 0.004));
      ctx.scale(1, wideH / Math.max(1, wideR));
      ctx.beginPath();
      ctx.arc(0, 0, wideR, 0, Math.PI * 2);
      ctx.fillStyle = wideGrad;
      ctx.fill();
      ctx.restore();

      // Layer B: Tight dark Ambient Occlusion contact line directly under base
      ctx.save();
      const aoR = shadowBaseW * 0.78;
      const aoH = Math.max(3, Math.round(outH * 0.012));
      const aoGrad = ctx.createRadialGradient(
        shadowCX,
        bottomY,
        aoR * 0.05,
        shadowCX,
        bottomY,
        aoR
      );
      aoGrad.addColorStop(
        0,
        `rgba(0, 0, 0, ${(isDarkBg ? 0.85 : 0.48) * shStrength})`
      );
      aoGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.translate(shadowCX, bottomY);
      ctx.scale(1, aoH / Math.max(1, aoR));
      ctx.beginPath();
      ctx.arc(0, 0, aoR, 0, Math.PI * 2);
      ctx.fillStyle = aoGrad;
      ctx.fill();
      ctx.restore();
    }

    // Draw the crisp cropped product directly onto the backdrop
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      prodCanvas,
      bounds.minX,
      bounds.minY,
      cropW,
      cropH,
      destX,
      destY,
      placedW,
      placedH
    );
    ctx.restore();
  } else {
    // Original or Vitrine Frame mode
    const padPx = isFrameMode
      ? Math.round(Math.min(outW, outH) * (adj.framePadding / 100))
      : 0;
    const innerX = padPx;
    const innerY = padPx;
    const innerW = Math.max(1, outW - padPx * 2);
    const innerH = Math.max(1, outH - padPx * 2);

    const photoCanvas = document.createElement("canvas");
    photoCanvas.width = innerW;
    photoCanvas.height = innerH;
    const pCtx = photoCanvas.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return;

    pCtx.imageSmoothingEnabled = true;
    pCtx.imageSmoothingQuality = "high";

    pCtx.save();
    if (!showOriginal) {
      const b = 100 + adj.brightness;
      const c = 100 + adj.contrast;
      const s = Math.max(0, 100 + adj.saturation);
      pCtx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
    } else {
      pCtx.filter = "none";
    }

    const offsetPxX = showOriginal ? 0 : (adj.offsetX / 100) * innerW;
    const offsetPxY = showOriginal ? 0 : (adj.offsetY / 100) * innerH;

    pCtx.translate(innerW / 2 + offsetPxX, innerH / 2 + offsetPxY);
    if (!showOriginal) {
      if (adj.rotation) pCtx.rotate((adj.rotation * Math.PI) / 180);
      pCtx.scale(adj.flipH ? -1 : 1, adj.flipV ? -1 : 1);
    }

    const zoom = showOriginal ? 1 : adj.zoom;
    const baseScale = Math.max(innerW / srcW, innerH / srcH) * zoom;
    const drawW = img.naturalWidth * baseScale;
    const drawH = img.naturalHeight * baseScale;
    pCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    pCtx.restore();

    if (!showOriginal) {
      if (adj.shadows !== 0) {
        applyShadowLift(pCtx, innerW, innerH, adj.shadows);
      }

      if (adj.warmth !== 0) {
        pCtx.save();
        pCtx.globalCompositeOperation = "soft-light";
        const alpha = (Math.abs(adj.warmth) / 35) * 0.42;
        pCtx.fillStyle =
          adj.warmth > 0
            ? `rgba(255, 178, 72, ${alpha})`
            : `rgba(88, 172, 255, ${alpha})`;
        pCtx.fillRect(0, 0, innerW, innerH);
        pCtx.restore();
      }

      // Gentle clarity sharpening in frame mode too if user hasn't dialed it
      const frameSharp = isFrameMode ? Math.max(18, adj.sharpness) : adj.sharpness;
      if (frameSharp > 0) {
        applySharpnessKernel(pCtx, innerW, innerH, frameSharp);
      }

      if (adj.bokeh > 0) {
        const blurCanvas = document.createElement("canvas");
        blurCanvas.width = innerW;
        blurCanvas.height = innerH;
        const bCtx = blurCanvas.getContext("2d");
        if (bCtx) {
          const blurPx = Math.max(
            2,
            Math.round((adj.bokeh / 100) * (Math.min(innerW, innerH) * 0.018))
          );
          bCtx.filter = `blur(${blurPx}px)`;
          bCtx.drawImage(photoCanvas, 0, 0);
          bCtx.filter = "none";
          bCtx.globalCompositeOperation = "destination-out";
          const radGrad = bCtx.createRadialGradient(
            innerW / 2,
            innerH / 2,
            Math.min(innerW, innerH) * 0.26,
            innerW / 2,
            innerH / 2,
            Math.max(innerW, innerH) * 0.62
          );
          radGrad.addColorStop(0, "rgba(0,0,0,1)");
          radGrad.addColorStop(0.65, "rgba(0,0,0,0.85)");
          radGrad.addColorStop(1, "rgba(0,0,0,0)");
          bCtx.fillStyle = radGrad;
          bCtx.fillRect(0, 0, innerW, innerH);
          pCtx.drawImage(blurCanvas, 0, 0);
        }
      }

      if (adj.vignette > 0) {
        pCtx.save();
        const vAlpha = (adj.vignette / 100) * 0.78;
        const vGrad = pCtx.createRadialGradient(
          innerW / 2,
          innerH / 2,
          Math.min(innerW, innerH) * 0.28,
          innerW / 2,
          innerH / 2,
          Math.max(innerW, innerH) * 0.76
        );
        vGrad.addColorStop(0, "rgba(0,0,0,0)");
        vGrad.addColorStop(1, `rgba(8,6,5,${vAlpha})`);
        pCtx.fillStyle = vGrad;
        pCtx.fillRect(0, 0, innerW, innerH);
        pCtx.restore();
      }
    }

    if (isFrameMode && hasBg) {
      const scaledRadius = Math.round(
        (adj.frameRadius / 600) * Math.min(outW, outH)
      );
      ctx.save();
      ctx.shadowColor = isDarkBg
        ? "rgba(0, 0, 0, 0.72)"
        : "rgba(15, 23, 42, 0.24)";
      ctx.shadowBlur = Math.round(Math.min(outW, outH) * 0.048);
      ctx.shadowOffsetY = Math.round(Math.min(outW, outH) * 0.018);
      drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, scaledRadius);
      ctx.fillStyle = "#000000";
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, scaledRadius);
      ctx.clip();
      ctx.drawImage(photoCanvas, innerX, innerY);
      ctx.restore();
    } else {
      ctx.drawImage(photoCanvas, 0, 0);
    }
  }

  // Optional Marketing Badge Sticker
  if (!showOriginal && adj.badgeText.trim()) {
    const styleObj =
      BADGE_STYLES.find((s) => s.id === adj.badgeStyle) || BADGE_STYLES[0];
    const text = adj.badgeText.trim().toUpperCase();
    const fontSize = Math.max(12, Math.round(Math.min(outW, outH) * 0.036));
    ctx.save();
    ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const metrics = ctx.measureText(text);
    const padX = Math.round(fontSize * 0.85);
    const padY = Math.round(fontSize * 0.48);
    const pillW = metrics.width + padX * 2;
    const pillH = fontSize + padY * 2;
    const margin = Math.round(Math.min(outW, outH) * 0.045);

    let bx = margin;
    let by = margin;
    if (adj.badgeCorner === "tr") {
      bx = outW - pillW - margin;
      by = margin;
    } else if (adj.badgeCorner === "bl") {
      bx = margin;
      by = outH - pillH - margin;
    } else if (adj.badgeCorner === "br") {
      bx = outW - pillW - margin;
      by = outH - pillH - margin;
    }

    ctx.shadowColor = "rgba(0,0,0,0.32)";
    ctx.shadowBlur = Math.round(fontSize * 0.7);
    ctx.shadowOffsetY = Math.round(fontSize * 0.2);
    drawRoundedRectPath(ctx, bx, by, pillW, pillH, pillH / 2);
    ctx.fillStyle = styleObj.bg;
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.fillStyle = styleObj.fg;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(text, bx + pillW / 2, by + pillH / 2 + 1);
    ctx.restore();
  }

  // Optional Brand Watermark
  if (!showOriginal && adj.watermarkText.trim()) {
    const wm = adj.watermarkText.trim();
    const fontSize = Math.max(11, Math.round(Math.min(outW, outH) * 0.032));
    ctx.save();
    ctx.globalAlpha = adj.watermarkOpacity / 100;
    ctx.font = `700 ${fontSize}px Georgia, serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    const margin = Math.round(Math.min(outW, outH) * 0.038);
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 6;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(wm, outW - margin, outH - margin);
    ctx.restore();
  }
}

export function PhotoEnhancerModal({
  imageUrl,
  defaultWatermark,
  storeUniverse,
  storePrimaryColor,
  productCategoryName,
  productName,
  productPrice,
  productComparePrice,
  productBadge,
  onClose,
  onSaved,
}: PhotoEnhancerModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);
  const customBgImgRef = useRef<HTMLImageElement | null>(null);
  const bgImageMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const dragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startProdX: number;
    startBottomY: number;
  } | null>(null);

  const defaultSector = useMemo(
    () => mapUniverseToPhotoSector(storeUniverse, productCategoryName),
    [storeUniverse, productCategoryName]
  );

  const storeTheme = useMemo(
    () =>
      getStoreUniverse(
        storeUniverse,
        defaultWatermark,
        storePrimaryColor || undefined
      ),
    [storeUniverse, defaultWatermark, storePrimaryColor]
  );

  const [loadingImg, setLoadingImg] = useState(true);
  const [imgError, setImgError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>("backgrounds");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("studio");
  const [livePreviewUrl, setLivePreviewUrl] = useState<string | null>(null);
  const [activeSector, setActiveSector] = useState<string>(defaultSector);
  const [activePreset, setActivePreset] = useState<string>("original");
  const [showOriginal, setShowOriginal] = useState(false);
  const [adj, setAdj] = useState<Adjustments>(DEFAULT_ADJUSTMENTS);
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [bgLoadTick, setBgLoadTick] = useState(0);

  const selectedPhotoBg = useMemo(
    () =>
      PHOTO_STUDIO_BACKGROUNDS.find((b) => b.id === adj.backgroundId) || null,
    [adj.backgroundId]
  );
  const currentPodiumPercent = Math.round(
    (adj.backgroundId === "transparent"
      ? 0.84
      : selectedPhotoBg
        ? selectedPhotoBg.podiumY
        : 0.78) * 100
  );
  const canDragProductOnBg =
    !showOriginal &&
    previewMode === "studio" &&
    adj.backgroundId !== "none" &&
    (adj.backgroundId === "transparent" || adj.bgApplyMode === "cutout");

  const ensureBgPhotoLoaded = useCallback((url: string): Promise<void> => {
    const existing = bgImageMapRef.current.get(url);
    if (existing && existing.complete && existing.naturalWidth > 0) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const bgImg = existing || new window.Image();
      bgImg.crossOrigin = "anonymous";
      bgImg.onload = () => {
        setBgLoadTick((t) => t + 1);
        resolve();
      };
      bgImg.onerror = () => resolve();
      if (!existing) {
        bgImg.src = url;
        bgImageMapRef.current.set(url, bgImg);
      }
    });
  }, []);

  useEffect(() => {
    if (!imageUrl) return;
    let cancelled = false;
    setLoadingImg(true);
    setImgError(null);
    setLivePreviewUrl(null);
    setPreviewMode("studio");
    setAdj(DEFAULT_ADJUSTMENTS);
    setCustomBgUrl(null);
    customBgImgRef.current = null;
    setActivePreset("original");
    setActiveSector(defaultSector);
    setActiveTab("backgrounds");
    setShowOriginal(false);

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      loadedImgRef.current = img;
      setLoadingImg(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      setImgError("Impossible de charger cette image pour l'édition.");
      setLoadingImg(false);
    };
    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl, defaultSector]);

  const redrawPreview = useCallback(() => {
    const canvas = canvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas || !img) return;
    // Render crisp 960px preview so the product NEVER looks blurry on HiDPI screens
    renderEnhancedCanvas(
      canvas,
      img,
      adj,
      960,
      showOriginal,
      bgImageMapRef.current,
      customBgImgRef.current
    );
    try {
      setLivePreviewUrl(
        adj.backgroundId === "transparent" && !showOriginal
          ? canvas.toDataURL("image/png")
          : canvas.toDataURL("image/webp", 0.9)
      );
    } catch {
      setLivePreviewUrl(null);
    }
  }, [adj, showOriginal]);

  useEffect(() => {
    if (!loadingImg && !imgError) {
      redrawPreview();
    }
  }, [loadingImg, imgError, redrawPreview, bgLoadTick, customBgUrl]);

  const filteredPhotoBackgrounds = useMemo(() => {
    if (activeSector === "all") return PHOTO_STUDIO_BACKGROUNDS;
    return PHOTO_STUDIO_BACKGROUNDS.filter((b) =>
      b.sectorIds.includes(activeSector)
    );
  }, [activeSector]);

  function handleSelectPhotoBackground(bgId: string, bgImageUrl: string) {
    void ensureBgPhotoLoaded(bgImageUrl);
    setAdj((p) => ({
      ...p,
      backgroundId: bgId,
      // Auto-snap product cleanly onto the new backdrop's podium
      productBottomY: null,
    }));
  }

  function handleUploadCustomBackground(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      if (!dataUrl) return;
      const bgImg = new window.Image();
      bgImg.onload = () => {
        customBgImgRef.current = bgImg;
        setCustomBgUrl(dataUrl);
        setAdj((prev) => ({
          ...prev,
          backgroundId: "custom_bg",
          productBottomY: null,
        }));
        setBgLoadTick((t) => t + 1);
        toast.success("Votre photo d'arrière-plan a été appliquée !");
      };
      bgImg.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  // Direct mouse/touch drag on preview canvas to install/position the product on the backdrop
  function handleCanvasPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!canDragProductOnBg) return;
    const startBottom =
      adj.productBottomY !== null ? adj.productBottomY : currentPodiumPercent;
    dragRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startProdX: adj.productX,
      startBottomY: startBottom,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleCanvasPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    const canvas = canvasRef.current;
    if (!drag || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dxPct = ((e.clientX - drag.startClientX) / Math.max(1, rect.width)) * 100;
    const dyPct = ((e.clientY - drag.startClientY) / Math.max(1, rect.height)) * 100;
    const nextX = Math.round(Math.min(90, Math.max(10, drag.startProdX + dxPct)));
    const nextBottomY = Math.round(
      Math.min(96, Math.max(30, drag.startBottomY + dyPct))
    );
    setAdj((p) => ({
      ...p,
      productX: nextX,
      productBottomY: nextBottomY,
    }));
  }

  function handleCanvasPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (dragRef.current) {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  }

  function handleSelectPreset(preset: StudioPreset) {
    setActivePreset(preset.id);
    setAdj((prev) => ({
      ...prev,
      ...preset.values,
    }));
  }

  function handleSmartAutoEnhance() {
    const img = loadedImgRef.current;
    if (!img) return;

    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = 64;
    sampleCanvas.height = 64;
    const sCtx = sampleCanvas.getContext("2d");
    if (!sCtx) return;
    sCtx.drawImage(img, 0, 0, 64, 64);
    const data = sCtx.getImageData(0, 0, 64, 64).data;

    let lumSum = 0;
    let darkPixels = 0;
    const totalPixels = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      lumSum += lum;
      if (lum < 75) darkPixels++;
    }
    const avgLum = lumSum / totalPixels;
    const darkRatio = darkPixels / totalPixels;

    const autoBrightness =
      avgLum < 95 ? 20 : avgLum < 125 ? 12 : avgLum > 195 ? -4 : 6;
    const autoShadows = darkRatio > 0.35 ? 26 : darkRatio > 0.18 ? 14 : 6;
    const autoContrast = avgLum < 110 ? 15 : 13;

    setActivePreset("auto_pro");
    setAdj((prev) => ({
      ...prev,
      brightness: autoBrightness,
      contrast: autoContrast,
      shadows: autoShadows,
      saturation: 14,
      warmth: 3,
      sharpness: 52,
      vignette: 8,
    }));
    toast.success("Correction HD studio automatique appliquée !");
  }

  function handleResetAll() {
    setActivePreset("original");
    setAdj(DEFAULT_ADJUSTMENTS);
    setCustomBgUrl(null);
    customBgImgRef.current = null;
  }

  async function handleSaveEnhanced() {
    const img = loadedImgRef.current;
    if (!img) return;
    setSaving(true);
    try {
      if (selectedPhotoBg) {
        await ensureBgPhotoLoaded(selectedPhotoBg.imageUrl);
      }

      // Export at crisp 1280px HD with balanced WebP quality (0.88) for sharp look & fast 4G loading
      const exportCanvas = document.createElement("canvas");
      renderEnhancedCanvas(
        exportCanvas,
        img,
        adj,
        1280,
        false,
        bgImageMapRef.current,
        customBgImgRef.current
      );

      const isTransparentExport = adj.backgroundId === "transparent";
      const mimeType = isTransparentExport ? "image/png" : "image/webp";
      const blob = await new Promise<Blob | null>((resolve) =>
        exportCanvas.toBlob(
          resolve,
          mimeType,
          isTransparentExport ? undefined : 0.88
        )
      );

      if (!blob) {
        toast.error("Erreur lors du rendu de l'image améliorée.");
        return;
      }

      const file = new File(
        [blob],
        isTransparentExport
          ? `cutout-${Date.now()}.png`
          : `enhanced-${Date.now()}.webp`,
        { type: mimeType }
      );
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "product");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur sauvegarde de la photo améliorée");
        return;
      }

      toast.success("Photo produit HD enregistrée !");
      onSaved(data.url);
    } catch {
      toast.error("Impossible d'enregistrer la photo améliorée");
    } finally {
      setSaving(false);
    }
  }

  if (!imageUrl) return null;

  const tabs: {
    id: StudioTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "backgrounds", label: "Fonds", icon: ImageIcon },
    { id: "presets", label: "Presets", icon: Sparkles },
    { id: "adjust", label: "Réglages", icon: Sliders },
    { id: "crop", label: "Cadrage", icon: Crop },
    { id: "badge", label: "Sticker", icon: Tag },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[26px] border border-slate-200 bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b bg-gradient-to-r from-[#121526] via-[#1C213D] to-[#121526] px-4 py-3 text-white sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#D8B35C] to-[#F3DFAA] text-[#14100A] shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold sm:text-base">
                Studio Photo Produit HD
              </h2>
              <p className="text-[10.5px] text-white/70 sm:text-xs">
                {PHOTO_STUDIO_BACKGROUNDS.length} vrais décors studio, suppression de fond (PNG transparent), pose sur podium &amp; netteté HD
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left: Live Preview Stage */}
          <div className="flex flex-col items-center justify-between gap-2.5 bg-[#0F111A] p-3 sm:p-5 lg:col-span-6">
            {/* Preview Mode Switcher */}
            <div className="grid w-full grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setPreviewMode("studio")}
                className={`flex items-center justify-center gap-1 rounded-xl py-1.5 text-[10.5px] font-extrabold transition-all cursor-pointer ${
                  previewMode === "studio"
                    ? "bg-white text-[#121526] shadow-sm"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                <span className="truncate">Studio Photo</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("site_grid")}
                className={`flex items-center justify-center gap-1 rounded-xl py-1.5 text-[10.5px] font-extrabold transition-all cursor-pointer ${
                  previewMode === "site_grid"
                    ? "bg-gradient-to-r from-[#D8B35C] to-[#F3DFAA] text-[#14100A] shadow-sm"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Smartphone className="h-3 w-3 shrink-0" />
                <span className="truncate">Dans le site</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("site_detail")}
                className={`flex items-center justify-center gap-1 rounded-xl py-1.5 text-[10.5px] font-extrabold transition-all cursor-pointer ${
                  previewMode === "site_detail"
                    ? "bg-gradient-to-r from-[#D8B35C] to-[#F3DFAA] text-[#14100A] shadow-sm"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <ShoppingBag className="h-3 w-3 shrink-0" />
                <span className="truncate">Fiche produit</span>
              </button>
            </div>

            <div className="relative flex min-h-[225px] w-full flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#171A27] p-2 sm:min-h-[380px]">
              {loadingImg ? (
                <div className="flex flex-col items-center gap-2 text-xs text-white/70">
                  <Loader2 className="h-6 w-6 animate-spin text-[#D8B35C]" />
                  <span>Chargement du studio photo...</span>
                </div>
              ) : imgError ? (
                <p className="px-4 text-center text-xs font-semibold text-rose-400">
                  {imgError}
                </p>
              ) : (
                <>
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handleCanvasPointerDown}
                    onPointerMove={handleCanvasPointerMove}
                    onPointerUp={handleCanvasPointerUp}
                    onPointerCancel={handleCanvasPointerUp}
                    style={
                      adj.backgroundId === "transparent" && !showOriginal
                        ? {
                            backgroundColor: "#E5E7EB",
                            backgroundImage:
                              "linear-gradient(45deg, #CBD5E1 25%, transparent 25%), linear-gradient(-45deg, #CBD5E1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #CBD5E1 75%), linear-gradient(-45deg, transparent 75%, #CBD5E1 75%)",
                            backgroundSize: "18px 18px",
                            backgroundPosition:
                              "0 0, 0 9px, 9px -9px, -9px 0px",
                          }
                        : undefined
                    }
                    className={
                      previewMode === "studio"
                        ? `max-h-[270px] max-w-full rounded-xl object-contain shadow-2xl sm:max-h-[420px] touch-none ${
                            canDragProductOnBg
                              ? "cursor-grab active:cursor-grabbing"
                              : ""
                          }`
                        : "hidden"
                    }
                  />

                  {/* LIVE STOREFRONT PREVIEW: Mobile 2-Column Boutique Grid */}
                  {previewMode === "site_grid" && (
                    <div
                      className="flex h-full w-full max-w-[330px] flex-col overflow-hidden rounded-[26px] border-[3px] border-white/15 shadow-2xl"
                      style={{ background: storeTheme.pageBg }}
                    >
                      <div
                        className="flex items-center justify-between border-b px-3 py-2"
                        style={{
                          borderColor: storeTheme.cardBorder,
                          background:
                            storeTheme.mode === "dark"
                              ? "rgba(8,8,12,0.55)"
                              : "rgba(255,255,255,0.75)",
                        }}
                      >
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px]"
                            style={{
                              background: storeTheme.buttonGradient,
                              color: storeTheme.buttonText,
                            }}
                          >
                            <StoreIcon className="h-3 w-3" />
                          </span>
                          <span
                            className="truncate text-[11px] font-extrabold"
                            style={{ color: storeTheme.textPrimary }}
                          >
                            {defaultWatermark || "Ma Boutique"}
                          </span>
                        </div>
                        <span
                          className="rounded-full px-2 py-0.5 text-[8.5px] font-bold"
                          style={{
                            border: `1px solid ${storeTheme.cardBorder}`,
                            color: storeTheme.textMuted,
                          }}
                        >
                          Aperçu Live
                        </span>
                      </div>

                      <div className="grid flex-1 grid-cols-2 gap-2 p-2.5">
                        <div
                          className="flex flex-col overflow-hidden rounded-[15px] border shadow-md"
                          style={{
                            background: storeTheme.cardBg,
                            borderColor: storeTheme.cardBorder,
                          }}
                        >
                          <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-black/10">
                            {livePreviewUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={livePreviewUrl}
                                alt={productName || "Aperçu produit"}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                            {(productBadge ||
                              (productComparePrice &&
                                productPrice &&
                                productComparePrice > productPrice)) && (
                              <span
                                className="absolute start-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[7.5px] font-extrabold shadow-xs"
                                style={{
                                  background: storeTheme.buttonGradient,
                                  color: storeTheme.buttonText,
                                }}
                              >
                                {productBadge ||
                                  `-${Math.round(
                                    ((productComparePrice! - productPrice!) /
                                      productComparePrice!) *
                                      100
                                  )}%`}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-2">
                            <div>
                              <div className="mb-0.5 flex items-center gap-0.5 text-amber-400">
                                <Star className="h-2.5 w-2.5 fill-current" />
                                <span
                                  className="text-[8.5px] font-bold"
                                  style={{ color: storeTheme.textMuted }}
                                >
                                  4.9
                                </span>
                              </div>
                              <p
                                className="line-clamp-2 text-[10.5px] font-extrabold leading-tight"
                                style={{ color: storeTheme.textPrimary }}
                              >
                                {productName?.trim() || "Votre produit"}
                              </p>
                            </div>

                            <div className="mt-1.5 space-y-1.5">
                              <div className="flex flex-wrap items-baseline gap-1">
                                <span
                                  className="text-[11px] font-black"
                                  style={{ color: storeTheme.defaultAccent }}
                                >
                                  {formatPrice(
                                    productPrice && productPrice > 0
                                      ? productPrice
                                      : 89,
                                    "fr"
                                  )}
                                </span>
                                {productComparePrice &&
                                productPrice &&
                                productComparePrice > productPrice ? (
                                  <span
                                    className="text-[8.5px] line-through opacity-60"
                                    style={{ color: storeTheme.textMuted }}
                                  >
                                    {formatPrice(productComparePrice, "fr")}
                                  </span>
                                ) : null}
                              </div>
                              <div
                                className="flex h-6 w-full items-center justify-center rounded-lg text-[9px] font-extrabold"
                                style={{
                                  background: storeTheme.buttonGradient,
                                  color: storeTheme.buttonText,
                                }}
                              >
                                Commander
                              </div>
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex flex-col overflow-hidden rounded-[15px] border opacity-75"
                          style={{
                            background: storeTheme.cardBg,
                            borderColor: storeTheme.cardBorder,
                          }}
                        >
                          <div
                            className="flex aspect-[4/4.3] w-full items-center justify-center"
                            style={{
                              background:
                                storeTheme.mode === "dark"
                                  ? "rgba(255,255,255,0.05)"
                                  : "rgba(15,23,42,0.05)",
                            }}
                          >
                            <ShoppingBag
                              className="h-6 w-6 opacity-30"
                              style={{ color: storeTheme.textMuted }}
                            />
                          </div>
                          <div className="flex flex-1 flex-col justify-between p-2">
                            <div className="space-y-1">
                              <div
                                className="h-2 w-10 rounded-full opacity-25"
                                style={{ background: storeTheme.textMuted }}
                              />
                              <div
                                className="h-2.5 w-4/5 rounded-full opacity-35"
                                style={{ background: storeTheme.textPrimary }}
                              />
                              <div
                                className="h-2.5 w-3/5 rounded-full opacity-25"
                                style={{ background: storeTheme.textPrimary }}
                              />
                            </div>
                            <div className="mt-2 space-y-1.5">
                              <div
                                className="h-3 w-14 rounded-full opacity-40"
                                style={{ background: storeTheme.defaultAccent }}
                              />
                              <div
                                className="h-6 w-full rounded-lg opacity-45"
                                style={{ background: storeTheme.buttonGradient }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* LIVE STOREFRONT PREVIEW: Product Detail View */}
                  {previewMode === "site_detail" && (
                    <div
                      className="flex h-full w-full max-w-[320px] flex-col overflow-hidden rounded-[26px] border-[3px] border-white/15 shadow-2xl"
                      style={{ background: storeTheme.pageBg }}
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-black/10">
                        {livePreviewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={livePreviewUrl}
                            alt={productName || "Fiche produit"}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                        <span
                          className="absolute start-2.5 top-2.5 rounded-full px-2 py-0.5 text-[9px] font-extrabold backdrop-blur-md"
                          style={{
                            background: "rgba(0,0,0,0.55)",
                            color: "#FFFFFF",
                          }}
                        >
                          {defaultWatermark || "Ma Boutique"}
                        </span>
                      </div>

                      <div
                        className="flex flex-1 flex-col justify-between gap-2 p-3"
                        style={{ background: storeTheme.cardBg }}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className="truncate text-xs font-extrabold"
                              style={{ color: storeTheme.textPrimary }}
                            >
                              {productName?.trim() || "Nom de votre produit"}
                            </p>
                            <span
                              className="shrink-0 text-xs font-black"
                              style={{ color: storeTheme.defaultAccent }}
                            >
                              {formatPrice(
                                productPrice && productPrice > 0
                                  ? productPrice
                                  : 89,
                                "fr"
                              )}
                            </span>
                          </div>
                          <p
                            className="mt-0.5 text-[9.5px]"
                            style={{ color: storeTheme.textMuted }}
                          >
                            ★ 4.9 • Livraison 24h-48h • Paiement à la livraison
                          </p>
                        </div>

                        <div
                          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-xl text-[10.5px] font-extrabold shadow-sm"
                          style={{
                            background: storeTheme.buttonGradient,
                            color: storeTheme.buttonText,
                          }}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Commander maintenant</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {!loadingImg && !imgError && previewMode === "studio" && (
                <>
                  <span className="pointer-events-none absolute start-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-md">
                    {showOriginal
                      ? "Photo originale"
                      : adj.backgroundId === "transparent"
                        ? "✂️ Fond supprimé (PNG)"
                        : "✨ Aperçu HD"}
                  </span>
                  {canDragProductOnBg && (
                    <span className="pointer-events-none absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-0.5 text-[9.5px] font-bold text-amber-200 backdrop-blur-md">
                      <Move className="h-2.5 w-2.5" />
                      <span>Glissez le produit sur le fond</span>
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Quick Action Bar Under Preview */}
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSmartAutoEnhance}
                  disabled={loadingImg || Boolean(imgError)}
                  className="inline-flex h-8.5 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D8B35C] to-[#F4E1B0] px-3 text-[11px] font-extrabold text-[#14100A] shadow-md transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>Auto Pro</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setAdj((p) => ({
                      ...p,
                      backgroundId:
                        p.backgroundId === "transparent" ? "none" : "transparent",
                      bgApplyMode: "cutout",
                      productBottomY: null,
                    }))
                  }
                  disabled={loadingImg || Boolean(imgError)}
                  className={`inline-flex h-8.5 items-center gap-1.5 rounded-full border px-3 text-[11px] font-extrabold transition-all active:scale-95 disabled:opacity-50 cursor-pointer ${
                    adj.backgroundId === "transparent"
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                      : "border-white/15 bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>
                    {adj.backgroundId === "transparent"
                      ? "Fond supprimé ✓"
                      : "Supprimer fond"}
                  </span>
                </button>

                {adj.backgroundId !== "none" && (
                  <button
                    type="button"
                    onClick={() =>
                      setAdj((p) => ({ ...p, backgroundId: "none" }))
                    }
                    className="inline-flex h-8.5 items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/15 px-2.5 text-[11px] font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Ban className="h-3 w-3" />
                    <span>Annuler fond</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onMouseDown={() => setShowOriginal(true)}
                  onMouseUp={() => setShowOriginal(false)}
                  onMouseLeave={() => setShowOriginal(false)}
                  onTouchStart={() => setShowOriginal(true)}
                  onTouchEnd={() => setShowOriginal(false)}
                  onClick={() => setShowOriginal((v) => !v)}
                  className={`inline-flex h-8.5 items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold transition-colors cursor-pointer ${
                    showOriginal
                      ? "border-[#D8B35C] bg-[#D8B35C]/20 text-[#F4E1B0]"
                      : "border-white/15 bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{showOriginal ? "Original" : "Avant/Après"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex h-8.5 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 text-[11px] font-bold text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: 5-Tab Pro Control Studio */}
          <div className="flex flex-col lg:col-span-6">
            <div className="grid grid-cols-5 gap-1 border-b bg-slate-50 p-1.5 sm:p-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[9.5px] font-extrabold transition-all sm:flex-row sm:gap-1 sm:text-[11.5px] cursor-pointer ${
                      active
                        ? "bg-[#121526] text-white shadow-sm"
                        : "text-slate-600 hover:bg-white hover:text-[#121526]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-3.5 sm:p-5">
              {/* TAB 1: REAL STUDIO PHOTO BACKDROPS + PURE STUDIO COLORS + REMOVE/CANCEL BACKGROUND */}
              {activeTab === "backgrounds" && (
                <div className="space-y-4">
                  {/* Direct 1-Click Background Removal & Cancel Background Controls */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setAdj((p) => ({
                          ...p,
                          backgroundId: "transparent",
                          bgApplyMode: "cutout",
                          productBottomY: null,
                        }))
                      }
                      className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-[11px] font-extrabold transition-all cursor-pointer ${
                        adj.backgroundId === "transparent"
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20"
                          : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40"
                      }`}
                    >
                      <Eraser className="h-3.5 w-3.5 shrink-0" />
                      <span>Supprimer le fond (PNG)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAdj((p) => ({ ...p, backgroundId: "none" }))
                      }
                      className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-[11px] font-extrabold transition-all cursor-pointer ${
                        adj.backgroundId === "none"
                          ? "border-[#121526] bg-[#121526] text-white"
                          : "border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100/70"
                      }`}
                    >
                      <Ban className="h-3.5 w-3.5 shrink-0" />
                      <span>Annuler le fond (Original)</span>
                    </button>
                  </div>

                  {/* Mode Switch: Détourage Auto vs Vitrine Studio */}
                  {adj.backgroundId !== "transparent" && (
                    <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() =>
                          setAdj((p) => ({ ...p, bgApplyMode: "cutout" }))
                        }
                        className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-extrabold transition-all cursor-pointer ${
                          adj.bgApplyMode === "cutout"
                            ? "bg-white text-[#5B3CF5] shadow-xs"
                            : "text-slate-600"
                        }`}
                      >
                        <Wand2 className="h-3.5 w-3.5" />
                        <span>Poser sur le fond</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAdj((p) => ({ ...p, bgApplyMode: "frame" }))
                        }
                        className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-extrabold transition-all cursor-pointer ${
                          adj.bgApplyMode === "frame"
                            ? "bg-white text-[#5B3CF5] shadow-xs"
                            : "text-slate-600"
                        }`}
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>Vitrine Studio (Cadre)</span>
                      </button>
                    </div>
                  )}

                  {/* SECTION A: 16 PURE STUDIO COLORS */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                        16 Couleurs Studio Pro
                      </p>
                      {adj.backgroundId !== "none" && (
                        <button
                          type="button"
                          onClick={() =>
                            setAdj((p) => ({ ...p, backgroundId: "none" }))
                          }
                          className="text-[10px] font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          Retirer le fond
                        </button>
                      )}
                    </div>
                    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                      <button
                        type="button"
                        title="Photo originale (sans fond)"
                        onClick={() =>
                          setAdj((p) => ({ ...p, backgroundId: "none" }))
                        }
                        className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full border text-[9px] font-extrabold transition-all cursor-pointer ${
                          adj.backgroundId === "none"
                            ? "border-[#5B3CF5] bg-[#F5F2FF] text-[#5B3CF5] ring-2 ring-[#5B3CF5]/25"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        Off
                      </button>
                      {STUDIO_COLOR_BACKDROPS.map((col) => {
                        const active = adj.backgroundId === col.id;
                        return (
                          <button
                            key={col.id}
                            type="button"
                            title={col.name}
                            onClick={() =>
                              setAdj((p) => ({
                                ...p,
                                backgroundId: col.id,
                                productBottomY: null,
                              }))
                            }
                            className={`relative flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full border transition-transform hover:scale-105 cursor-pointer ${
                              active
                                ? "border-[#5B3CF5] ring-2 ring-[#5B3CF5]/40 scale-105"
                                : "border-slate-300/80"
                            }`}
                            style={{
                              background: `radial-gradient(circle at 35% 30%, ${col.hexCenter}, ${col.hexEdge})`,
                            }}
                          >
                            {active && (
                              <Check
                                className={`h-3.5 w-3.5 stroke-[3] ${
                                  col.mode === "dark"
                                    ? "text-white"
                                    : "text-[#5B3CF5]"
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SECTION B: 45 REAL PHOTOGRAPHIC STUDIO BACKDROPS BY CATEGORY */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                        Vrais Décors Photo Studio ({filteredPhotoBackgrounds.length})
                      </p>
                      {productCategoryName && (
                        <span className="rounded-full bg-[#F5F2FF] px-2 py-0.5 text-[9.5px] font-bold text-[#5B3CF5]">
                          Catégorie : {productCategoryName}
                        </span>
                      )}
                    </div>

                    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                      {PHOTO_STUDIO_SECTORS.map((sec) => {
                        const active = activeSector === sec.id;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => setActiveSector(sec.id)}
                            className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-all cursor-pointer ${
                              active
                                ? "border-[#5B3CF5] bg-[#5B3CF5] text-white shadow-2xs"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {sec.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid max-h-[225px] grid-cols-2 gap-2 overflow-y-auto pe-0.5 sm:grid-cols-3">
                      {filteredPhotoBackgrounds.map((bg) => {
                        const active = adj.backgroundId === bg.id;
                        return (
                          <button
                            key={bg.id}
                            type="button"
                            onClick={() =>
                              handleSelectPhotoBackground(bg.id, bg.imageUrl)
                            }
                            className={`group flex flex-col overflow-hidden rounded-xl border text-start transition-all cursor-pointer ${
                              active
                                ? "border-[#5B3CF5] ring-2 ring-[#5B3CF5]/30 shadow-sm"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <div className="relative h-18 w-full overflow-hidden bg-slate-100">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={bg.imageUrl}
                                alt={bg.name}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                style={{
                                  filter: bg.photoFilter,
                                  transform: bg.flipBg
                                    ? "scaleX(-1)"
                                    : undefined,
                                }}
                              />
                              {bg.tintColor && (
                                <span
                                  className="pointer-events-none absolute inset-0"
                                  style={{ backgroundColor: bg.tintColor }}
                                />
                              )}
                              {active && (
                                <span className="absolute end-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5B3CF5] text-white shadow-sm">
                                  <Check className="h-3 w-3 stroke-[3]" />
                                </span>
                              )}
                            </div>
                            <div className="bg-white px-2 py-1.5">
                              <p className="truncate text-[10.5px] font-extrabold text-[#121526]">
                                {bg.name}
                              </p>
                              <p className="truncate text-[9px] text-slate-500">
                                {bg.subtitle}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SECTION C: INSTALL PRODUCT ON BACKGROUND & LIGHT HARMONY */}
                  {adj.backgroundId !== "none" && (
                    <div className="space-y-3 rounded-2xl border border-[#5B3CF5]/20 bg-[#FAF9FF] p-3">
                      {adj.backgroundId === "transparent" ||
                      adj.bgApplyMode === "cutout" ? (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] font-extrabold text-[#121526]">
                              {adj.backgroundId === "transparent"
                                ? "Réglages de suppression du fond (PNG transparent)"
                                : "Installer & harmoniser le produit sur le fond"}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setAdj((p) => ({
                                  ...p,
                                  productX: 50,
                                  productBottomY: null,
                                  productScale: 72,
                                }))
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold text-[#5B3CF5] shadow-2xs ring-1 ring-[#5B3CF5]/25 hover:bg-[#F2EEFF] cursor-pointer"
                            >
                              <Crosshair className="h-3 w-3" />
                              <span>
                                {adj.backgroundId === "transparent"
                                  ? "Recentrer"
                                  : "Poser sur podium"}
                              </span>
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <SliderField
                              label="Sensibilité détourage"
                              value={adj.cutoutTolerance}
                              min={10}
                              max={80}
                              onChange={(v) =>
                                setAdj((p) => ({ ...p, cutoutTolerance: v }))
                              }
                            />
                            <SliderField
                              label="Finesse des bords"
                              value={adj.cutoutFeather}
                              min={0}
                              max={18}
                              onChange={(v) =>
                                setAdj((p) => ({ ...p, cutoutFeather: v }))
                              }
                            />
                            <SliderField
                              label="Taille du produit"
                              value={adj.productScale}
                              min={35}
                              max={115}
                              unit="%"
                              onChange={(v) =>
                                setAdj((p) => ({ ...p, productScale: v }))
                              }
                            />
                            <SliderField
                              label="Hauteur sur le fond"
                              value={
                                adj.productBottomY !== null
                                  ? adj.productBottomY
                                  : currentPodiumPercent
                              }
                              min={35}
                              max={95}
                              unit="%"
                              onChange={(v) =>
                                setAdj((p) => ({ ...p, productBottomY: v }))
                              }
                            />
                            {adj.backgroundId !== "transparent" && (
                              <>
                                <SliderField
                                  label="Harmonie lumière / fond"
                                  value={adj.bgHarmonize}
                                  min={0}
                                  max={100}
                                  unit="%"
                                  onChange={(v) =>
                                    setAdj((p) => ({ ...p, bgHarmonize: v }))
                                  }
                                />
                                <SliderField
                                  label="Ombre au sol"
                                  value={adj.bgShadow}
                                  min={0}
                                  max={100}
                                  unit="%"
                                  onChange={(v) =>
                                    setAdj((p) => ({ ...p, bgShadow: v }))
                                  }
                                />
                              </>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          <SliderField
                            label="Marge du fond"
                            value={adj.framePadding}
                            min={3}
                            max={18}
                            unit="%"
                            onChange={(v) =>
                              setAdj((p) => ({ ...p, framePadding: v }))
                            }
                          />
                          <SliderField
                            label="Coins arrondis"
                            value={adj.frameRadius}
                            min={0}
                            max={32}
                            unit="px"
                            onChange={(v) =>
                              setAdj((p) => ({ ...p, frameRadius: v }))
                            }
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* SECTION D: UPLOAD OWN CUSTOM BACKGROUND PHOTO */}
                  <div className="flex items-center gap-2">
                    <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-[11px] font-extrabold text-slate-700 transition-colors hover:border-[#5B3CF5] hover:bg-[#F5F2FF] hover:text-[#5B3CF5]">
                      <Upload className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {customBgUrl
                          ? "Changer ma photo de fond"
                          : "Importer ma propre photo de fond"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUploadCustomBackground}
                      />
                    </label>
                    {customBgUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setAdj((p) => ({
                            ...p,
                            backgroundId: "custom_bg",
                            productBottomY: null,
                          }))
                        }
                        className={`h-9 w-12 shrink-0 overflow-hidden rounded-xl border-2 cursor-pointer ${
                          adj.backgroundId === "custom_bg"
                            ? "border-[#5B3CF5] ring-2 ring-[#5B3CF5]/30"
                            : "border-slate-200"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customBgUrl}
                          alt="Mon fond"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: 10 STUDIO PRESETS */}
              {activeTab === "presets" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      10 Filtres Studio E-Commerce
                    </p>
                    <span className="text-[10px] font-semibold text-[#5B3CF5]">
                      1 clic
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                    {STUDIO_PRESETS.map((preset) => {
                      const active = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-start transition-all cursor-pointer ${
                            active
                              ? "border-[#5B3CF5] bg-[#F5F2FF] shadow-xs ring-1 ring-[#5B3CF5]/30"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm">
                            {preset.emoji}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-extrabold text-[#121526]">
                              {preset.label}
                            </p>
                            <p className="truncate text-[10px] text-slate-500">
                              {preset.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: FINE PRO SLIDERS */}
              {activeTab === "adjust" && (
                <div className="space-y-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <SunMedium className="h-3.5 w-3.5 text-[#5B3CF5]" />
                    <span>Lumière, Couleurs & Netteté HD</span>
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <SliderField
                      label="Luminosité"
                      value={adj.brightness}
                      min={-40}
                      max={50}
                      onChange={(v) => {
                        setActivePreset("custom");
                        setAdj((p) => ({ ...p, brightness: v }));
                      }}
                    />
                    <SliderField
                      label="Contraste"
                      value={adj.contrast}
                      min={-35}
                      max={50}
                      onChange={(v) => {
                        setActivePreset("custom");
                        setAdj((p) => ({ ...p, contrast: v }));
                      }}
                    />
                    <SliderField
                      label="Éclaircir les ombres"
                      value={adj.shadows}
                      min={-30}
                      max={50}
                      onChange={(v) => {
                        setActivePreset("custom");
                        setAdj((p) => ({ ...p, shadows: v }));
                      }}
                    />
                    <SliderField
                      label="Couleurs (Saturation)"
                      value={adj.saturation}
                      min={-100}
                      max={60}
                      onChange={(v) => {
                        setActivePreset("custom");
                        setAdj((p) => ({ ...p, saturation: v }));
                      }}
                    />
                    <SliderField
                      label="Chaleur (Froid ↔ Doré)"
                      value={adj.warmth}
                      min={-35}
                      max={35}
                      onChange={(v) => {
                        setActivePreset("custom");
                        setAdj((p) => ({ ...p, warmth: v }));
                      }}
                    />
                    <SliderField
                      label="Netteté HD"
                      value={adj.sharpness}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => {
                        setActivePreset("custom");
                        setAdj((p) => ({ ...p, sharpness: v }));
                      }}
                    />
                  </div>

                  <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <Focus className="h-3.5 w-3.5 text-[#5B3CF5]" />
                      <span>Effets Optiques Studio</span>
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <SliderField
                        label="Flou arrière-plan (Portrait)"
                        value={adj.bokeh}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => {
                          setActivePreset("custom");
                          setAdj((p) => ({ ...p, bokeh: v }));
                        }}
                      />
                      <SliderField
                        label="Vignettage (Focus centre)"
                        value={adj.vignette}
                        min={0}
                        max={70}
                        unit="%"
                        onChange={(v) => {
                          setActivePreset("custom");
                          setAdj((p) => ({ ...p, vignette: v }));
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: CROP, FLIP, ZOOM & POSITION */}
              {activeTab === "crop" && (
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <Crop className="h-3.5 w-3.5 text-[#5B3CF5]" />
                      <span>Format & Orientation</span>
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: "original", label: "Libre" },
                          { id: "1:1", label: "Carré 1:1" },
                          { id: "4:5", label: "4:5 Insta" },
                          { id: "4:3", label: "4:3" },
                          { id: "9:16", label: "9:16 Story" },
                        ] as { id: AspectMode; label: string }[]
                      ).map((fmt) => (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() =>
                            setAdj((p) => ({ ...p, aspect: fmt.id }))
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                            adj.aspect === fmt.id
                              ? "border-[#121526] bg-[#121526] text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {fmt.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setAdj((p) => ({
                            ...p,
                            rotation: (p.rotation + 270) % 360,
                          }))
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>-90°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAdj((p) => ({
                            ...p,
                            rotation: (p.rotation + 90) % 360,
                          }))
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                        <span>+90°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAdj((p) => ({ ...p, flipH: !p.flipH }))
                        }
                        className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold cursor-pointer ${
                          adj.flipH
                            ? "border-[#5B3CF5] bg-[#F5F2FF] text-[#5B3CF5]"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <FlipHorizontal2 className="h-3.5 w-3.5" />
                        <span>Miroir H</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAdj((p) => ({ ...p, flipV: !p.flipV }))
                        }
                        className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold cursor-pointer ${
                          adj.flipV
                            ? "border-[#5B3CF5] bg-[#F5F2FF] text-[#5B3CF5]"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <FlipVertical2 className="h-3.5 w-3.5" />
                        <span>Miroir V</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-3">
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <ZoomIn className="h-3 w-3 text-[#5B3CF5]" />
                          Zoom
                        </span>
                        <span className="text-[#5B3CF5]">
                          {adj.zoom.toFixed(2)}x
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={1.8}
                        step={0.05}
                        value={adj.zoom}
                        onChange={(e) =>
                          setAdj((p) => ({
                            ...p,
                            zoom: Number(e.target.value),
                          }))
                        }
                        className="h-1.5 w-full cursor-pointer accent-[#5B3CF5]"
                      />
                    </div>
                    <SliderField
                      label="Décalage X"
                      value={adj.offsetX}
                      min={-30}
                      max={30}
                      unit="%"
                      onChange={(v) => setAdj((p) => ({ ...p, offsetX: v }))}
                    />
                    <SliderField
                      label="Décalage Y"
                      value={adj.offsetY}
                      min={-30}
                      max={30}
                      unit="%"
                      onChange={(v) => setAdj((p) => ({ ...p, offsetY: v }))}
                    />
                  </div>
                </div>
              )}

              {/* TAB 5: MARKETING BADGE STICKER & WATERMARK */}
              {activeTab === "badge" && (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <Tag className="h-3.5 w-3.5 text-[#5B3CF5]" />
                      <span>Badge Promo sur la photo</span>
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_BADGES.map((b) => (
                        <button
                          key={b || "none"}
                          type="button"
                          onClick={() =>
                            setAdj((p) => ({ ...p, badgeText: b }))
                          }
                          className={`rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-colors cursor-pointer ${
                            adj.badgeText === b
                              ? "border-[#5B3CF5] bg-[#5B3CF5] text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {b || "Aucun"}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      value={adj.badgeText}
                      onChange={(e) =>
                        setAdj((p) => ({ ...p, badgeText: e.target.value }))
                      }
                      placeholder="Ou écrivez un texte libre (ex: -25% AÏD, NOUVELLE COLLECTION)"
                      className="h-9 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold outline-none focus:border-[#5B3CF5]"
                    />

                    {adj.badgeText.trim() && (
                      <div className="grid grid-cols-1 gap-2.5 rounded-xl bg-slate-50 p-2.5 sm:grid-cols-2">
                        <div>
                          <p className="mb-1.5 text-[10px] font-bold uppercase text-slate-500">
                            Couleur du badge
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {BADGE_STYLES.map((st) => (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() =>
                                  setAdj((p) => ({ ...p, badgeStyle: st.id }))
                                }
                                className={`rounded-full border px-2.5 py-1 text-[10px] font-extrabold cursor-pointer ${
                                  adj.badgeStyle === st.id
                                    ? "ring-2 ring-[#5B3CF5]"
                                    : "border-slate-200"
                                }`}
                                style={{ backgroundColor: st.bg, color: st.fg }}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="mb-1.5 text-[10px] font-bold uppercase text-slate-500">
                            Position
                          </p>
                          <div className="grid grid-cols-2 gap-1">
                            {(
                              [
                                { id: "tl", label: "↖ Haut G." },
                                { id: "tr", label: "↗ Haut D." },
                                { id: "bl", label: "↙ Bas G." },
                                { id: "br", label: "↘ Bas D." },
                              ] as { id: BadgeCorner; label: string }[]
                            ).map((pos) => (
                              <button
                                key={pos.id}
                                type="button"
                                onClick={() =>
                                  setAdj((p) => ({
                                    ...p,
                                    badgeCorner: pos.id,
                                  }))
                                }
                                className={`rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${
                                  adj.badgeCorner === pos.id
                                    ? "border-[#121526] bg-[#121526] text-white"
                                    : "border-slate-200 bg-white text-slate-700"
                                }`}
                              >
                                {pos.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3">
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        <Shield className="h-3.5 w-3.5 text-[#5B3CF5]" />
                        <span>Filigrane / Signature Boutique</span>
                      </p>
                      {defaultWatermark && !adj.watermarkText && (
                        <button
                          type="button"
                          onClick={() =>
                            setAdj((p) => ({
                              ...p,
                              watermarkText: defaultWatermark,
                            }))
                          }
                          className="text-[10.5px] font-extrabold text-[#5B3CF5] hover:underline cursor-pointer"
                        >
                          Utiliser « {defaultWatermark} »
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={adj.watermarkText}
                      onChange={(e) =>
                        setAdj((p) => ({ ...p, watermarkText: e.target.value }))
                      }
                      placeholder="Ex: @MaBoutique • protège vos photos"
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-[#5B3CF5]"
                    />

                    {adj.watermarkText.trim() && (
                      <SliderField
                        label="Opacité du filigrane"
                        value={adj.watermarkOpacity}
                        min={15}
                        max={85}
                        unit="%"
                        onChange={(v) =>
                          setAdj((p) => ({ ...p, watermarkOpacity: v }))
                        }
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t bg-slate-50 px-4 py-3 sm:px-6">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 rounded-xl text-xs font-bold"
          >
            Annuler
          </Button>

          <Button
            type="button"
            disabled={saving || loadingImg || Boolean(imgError)}
            onClick={handleSaveEnhanced}
            className="boutiki-pro-gradient h-10 rounded-xl border-0 px-5 text-xs font-extrabold text-white shadow-md sm:text-sm"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            <span>Appliquer & Enregistrer en HD</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const display =
    value > 0 && min < 0 ? `+${value}${unit}` : `${value}${unit}`;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-700">
        <span>{label}</span>
        <span className="text-[#5B3CF5]">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer accent-[#5B3CF5]"
      />
    </div>
  );
}
