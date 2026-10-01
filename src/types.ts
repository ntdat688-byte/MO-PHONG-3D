export interface GeometryState {
  x: number; // corner triangle K leg (cm), range 0.1 to 3.9
  foldAngle: number; // folding angle in degrees, 0 (flat) to 90 (folded box)
  showCutPieces: boolean; // whether cut triangles are shown or hidden
  separateCutPieces: number; // animation offset for separating cut pieces (0 to 1)
  showBaseGrid: boolean; // grid overlay
  showDimensions: boolean; // dimension arrows and labels
  showWaterVolume: boolean; // show 3D volume fill
  autoRotate3D: boolean; // rotate 3D camera
  isPlayingFold: boolean; // auto animate folding
}

export interface CalculationResult {
  x: number; // K leg (cm)
  kHypotenuse: number; // b = x * sqrt(2)
  baseSide: number; // b = x * sqrt(2)
  baseArea: number; // S = b^2 = 2 * x^2
  hHypotenuse: number; // 8 - 2 * x
  height: number; // h = (4 - x) * sqrt(2)
  volume: number; // V = 2 * sqrt(2) * x^2 * (4 - x)
  isOptimal: boolean; // close to 8/3
  diffFromOptimal: number;
}

export const OPTIMAL_X = 8 / 3; // 2.666666...
export const MAX_VOLUME = (512 * Math.SQRT2) / 27; // ~26.819
export const ORIGINAL_SIDE = 8; // cm

export function calculateGeometry(x: number): CalculationResult {
  const clampedX = Math.max(0.1, Math.min(3.9, x));
  const baseSide = clampedX * Math.SQRT2;
  const baseArea = 2 * clampedX * clampedX;
  const hHypotenuse = ORIGINAL_SIDE - 2 * clampedX;
  const height = (ORIGINAL_SIDE / 2 - clampedX) * Math.SQRT2;
  const volume = baseArea * height;
  const isOptimal = Math.abs(clampedX - OPTIMAL_X) < 0.05;
  const diffFromOptimal = Math.abs(clampedX - OPTIMAL_X);

  return {
    x: clampedX,
    kHypotenuse: baseSide,
    baseSide,
    baseArea,
    hHypotenuse,
    height,
    volume,
    isOptimal,
    diffFromOptimal,
  };
}
