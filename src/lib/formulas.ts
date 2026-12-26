export function isValidFinite(n: number | null | undefined): n is number {
  return typeof n === 'number' && Number.isFinite(n);
}

export function formatNumber(val: number | null | undefined, precision = 2): string {
  if (!isValidFinite(val)) return '—';
  const safePrecision = Math.max(0, Math.min(6, Math.round(precision)));
  const fixed = val.toFixed(safePrecision);
  if (safePrecision === 0) return fixed;
  return fixed.replace(/\.?0+$/, '');
}

export type OhmsVar = 'v' | 'i' | 'r';

export interface OhmsLawResult {
  v: number | null;
  i: number | null;
  r: number | null;
  p: number | null;
  error?: string;
}

export function solveOhmsLaw(
  inputs: { v?: number | null; i?: number | null; r?: number | null },
  lastTwo: OhmsVar[]
): OhmsLawResult {
  const v = isValidFinite(inputs.v) ? inputs.v : null;
  const i = isValidFinite(inputs.i) ? inputs.i : null;
  const r = isValidFinite(inputs.r) ? inputs.r : null;

  const pair = lastTwo.slice(-2);
  const has = (k: OhmsVar) => pair.includes(k);

  if (pair.length < 2) {
    return { v, i, r, p: null };
  }

  if (has('v') && has('i')) {
    if (v === null || i === null) return { v, i, r: null, p: null };
    if (v < 0 || i < 0) return { v, i, r: null, p: null, error: 'Values must be non-negative.' };
    if (i === 0) return { v, i, r: null, p: 0, error: 'Current cannot be 0 when solving resistance.' };
    return { v, i, r: v / i, p: v * i };
  }

  if (has('v') && has('r')) {
    if (v === null || r === null) return { v, i: null, r, p: null };
    if (v < 0 || r < 0) return { v, i: null, r, p: null, error: 'Values must be non-negative.' };
    if (r === 0) return { v, i: null, r, p: null, error: 'Resistance cannot be 0 (short circuit).' };
    const solvedI = v / r;
    return { v, i: solvedI, r, p: v * solvedI };
  }

  if (has('i') && has('r')) {
    if (i === null || r === null) return { v: null, i, r, p: null };
    if (i < 0 || r < 0) return { v: null, i, r, p: null, error: 'Values must be non-negative.' };
    const solvedV = i * r;
    return { v: solvedV, i, r, p: solvedV * i };
  }

  return { v, i, r, p: null };
}

export type UnitCategory = 'length' | 'mass' | 'temp' | 'area' | 'volume' | 'torque';

// Base units: length=m, mass=kg, area=m2, volume=L, torque=Nm
export const UNIT_FACTORS: Record<Exclude<UnitCategory, 'temp'>, Record<string, number>> = {
  length: {
    mm: 0.001,
    cm: 0.01,
    m: 1,
    km: 1000,
    in: 0.0254,
    ft: 0.3048,
    yd: 0.9144,
    mi: 1609.344,
  },
  mass: {
    g: 0.001,
    kg: 1,
    oz: 0.028349523125,
    lb: 0.45359237,
    ton: 907.18474,
  },
  area: {
    mm2: 1e-6,
    cm2: 1e-4,
    m2: 1,
    in2: 0.00064516,
    ft2: 0.09290304,
    yd2: 0.83612736,
  },
  volume: {
    mL: 0.001,
    L: 1,
    m3: 1000,
    in3: 0.016387064,
    ft3: 28.316846592,
    gal: 3.785411784,
    oz_fl: 0.0295735295625,
  },
  torque: {
    Nm: 1,
    Ncm: 0.01,
    kgcm: 0.0980665,
    ftlbf: 1.3558179483,
    inlbf: 0.112984829,
  },
};

export function convertUnit(
  value: number,
  category: UnitCategory,
  from: string,
  to: string
): number | null {
  if (!isValidFinite(value)) return null;

  if (category === 'temp') {
    let celsius: number;
    if (from === 'C') celsius = value;
    else if (from === 'F') celsius = ((value - 32) * 5) / 9;
    else if (from === 'K') celsius = value - 273.15;
    else return null;

    if (to === 'C') return celsius;
    if (to === 'F') return (celsius * 9) / 5 + 32;
    if (to === 'K') return celsius + 273.15;
    return null;
  }

  const table = UNIT_FACTORS[category];
  if (!table || !(from in table) || !(to in table)) return null;
  const baseValue = value * table[from];
  return baseValue / table[to];
}

export function parseInchFraction(raw: string): number | null {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/"/g, '')
    .replace(/in$/i, '')
    .trim();
  if (!cleaned) return null;

  const mixed = cleaned.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    if (!Number.isFinite(whole) || !Number.isFinite(num) || !Number.isFinite(den) || den <= 0) {
      return null;
    }
    return whole + num / den;
  }

  const frac = cleaned.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den <= 0) return null;
    return num / den;
  }

  const val = Number(cleaned);
  if (!Number.isFinite(val) || val < 0) return null;
  return val;
}

export function formatNearestFraction(inches: number, denominator: 8 | 16 | 32 = 16): string {
  if (!isValidFinite(inches) || inches < 0) return '—';
  const totalTicks = Math.round(inches * denominator);
  const whole = Math.floor(totalTicks / denominator);
  let num = totalTicks % denominator;
  let den: number = denominator;

  if (num === 0) return `${whole}"`;
  while (num % 2 === 0 && den > 1) {
    num /= 2;
    den /= 2;
  }
  return whole > 0 ? `${whole} ${num}/${den}"` : `${num}/${den}"`;
}

export function calcSlope(rise: number, run: number): {
  angleDeg: number;
  gradePct: number;
  pitchPer12: number;
  hypotenuse: number;
  adaCompliant: boolean;
} | null {
  if (!isValidFinite(rise) || !isValidFinite(run) || run <= 0 || rise < 0) return null;
  const ratio = rise / run;
  const angleDeg = (Math.atan(ratio) * 180) / Math.PI;
  const gradePct = ratio * 100;
  const pitchPer12 = ratio * 12;
  const hypotenuse = Math.hypot(rise, run);
  return {
    angleDeg,
    gradePct,
    pitchPer12,
    hypotenuse,
    adaCompliant: ratio <= 1 / 12 + 1e-6,
  };
}

export const WOOD_MODULUS_PSI = {
  pine: 1200000,
  oak: 1800000,
  walnut: 1700000,
  plywood: 1000000,
  mdf: 500000,
} as const;

export type WoodSpecies = keyof typeof WOOD_MODULUS_PSI;

export function calcShelfSag(params: {
  loadLb: number;
  spanIn: number;
  thickIn: number;
  depthIn: number;
  species: WoodSpecies;
}): { deflectionIn: number; maxSafeIn: number; status: 'safe' | 'borderline' | 'sag' } | null {
  const { loadLb, spanIn, thickIn, depthIn, species } = params;
  if (
    !isValidFinite(loadLb) ||
    !isValidFinite(spanIn) ||
    !isValidFinite(thickIn) ||
    !isValidFinite(depthIn) ||
    loadLb < 0 ||
    spanIn <= 0 ||
    thickIn <= 0 ||
    depthIn <= 0
  ) {
    return null;
  }
  const E = WOOD_MODULUS_PSI[species];
  const inertia = (depthIn * Math.pow(thickIn, 3)) / 12;
  const deflectionIn = (5 * loadLb * Math.pow(spanIn, 3)) / (384 * E * inertia);
  const maxSafeIn = spanIn / 360; // L/360 classic stiffness benchmark (~0.033"/ft)
  const status = deflectionIn <= maxSafeIn ? 'safe' : deflectionIn <= maxSafeIn * 1.75 ? 'borderline' : 'sag';
  return { deflectionIn, maxSafeIn, status };
}

export function calcBeamLoad(
  loadLb: number,
  spanFt: number,
  modE: number,
  momI: number
): { maxMomentFtLb: number; maxDeflectionIn: number } | null {
  if (
    !isValidFinite(loadLb) ||
    !isValidFinite(spanFt) ||
    !isValidFinite(modE) ||
    !isValidFinite(momI) ||
    loadLb < 0 ||
    spanFt <= 0 ||
    modE <= 0 ||
    momI <= 0
  ) {
    return null;
  }
  const spanIn = spanFt * 12;
  const maxMomentInLb = (loadLb * spanIn) / 4;
  const maxDeflectionIn = (loadLb * Math.pow(spanIn, 3)) / (48 * modE * momI);
  return { maxMomentFtLb: maxMomentInLb / 12, maxDeflectionIn };
}

export function calcPipeFriction(
  gpm: number,
  diameterIn: number,
  lengthFt: number,
  cFactor: number
): { headLossFt: number; psiLoss: number } | null {
  if (
    !isValidFinite(gpm) ||
    !isValidFinite(diameterIn) ||
    !isValidFinite(lengthFt) ||
    !isValidFinite(cFactor) ||
    gpm < 0 ||
    diameterIn <= 0 ||
    lengthFt < 0 ||
    cFactor <= 0
  ) {
    return null;
  }
  if (gpm === 0 || lengthFt === 0) return { headLossFt: 0, psiLoss: 0 };
  const headLossFt =
    0.002083 * lengthFt * Math.pow(100 / cFactor, 1.852) * (Math.pow(gpm, 1.852) / Math.pow(diameterIn, 4.8655));
  return { headLossFt, psiLoss: headLossFt * 0.4335 };
}

export function calcFlowRate(
  diameterIn: number,
  velocityFps: number
): { flowCfs: number; flowGpm: number; flowLpm: number } | null {
  if (!isValidFinite(diameterIn) || !isValidFinite(velocityFps) || diameterIn <= 0 || velocityFps < 0) {
    return null;
  }
  const diameterFt = diameterIn / 12;
  const areaFt2 = Math.PI * Math.pow(diameterFt / 2, 2);
  const flowCfs = areaFt2 * velocityFps;
  const flowGpm = flowCfs * 448.831;
  return { flowCfs, flowGpm, flowLpm: flowGpm * 3.78541 };
}

export function calcConcrete(params: {
  mode: 'slab' | 'post';
  lengthFt?: number;
  widthFt?: number;
  depthIn?: number;
  postDiaIn?: number;
  postDepthIn?: number;
  postCount?: number;
  bagSizeLb: 40 | 60 | 80;
  includeWaste: boolean;
}): { cubicFeet: number; cubicYards: number; cubicMeters: number; bags: number } {
  let rawCuFt = 0;
  if (params.mode === 'slab') {
    const l = Math.max(0, Number(params.lengthFt) || 0);
    const w = Math.max(0, Number(params.widthFt) || 0);
    const d = Math.max(0, Number(params.depthIn) || 0);
    rawCuFt = l * w * (d / 12);
  } else {
    const diaFt = Math.max(0, Number(params.postDiaIn) || 0) / 12;
    const depthFt = Math.max(0, Number(params.postDepthIn) || 0) / 12;
    const count = Math.max(0, Math.round(Number(params.postCount) || 0));
    rawCuFt = Math.PI * Math.pow(diaFt / 2, 2) * depthFt * count;
  }

  const cubicFeet = rawCuFt * (params.includeWaste ? 1.1 : 1);
  const yieldPerBag = params.bagSizeLb === 40 ? 0.3 : params.bagSizeLb === 60 ? 0.45 : 0.6;
  return {
    cubicFeet,
    cubicYards: cubicFeet / 27,
    cubicMeters: cubicFeet * 0.0283168,
    bags: cubicFeet > 0 ? Math.ceil(cubicFeet / yieldPerBag) : 0,
  };
}

export function calcBoardFoot(params: {
  thickIn: number;
  widthIn: number;
  lengthFt: number;
  qty: number;
  pricePerBf?: number;
}): { boardFeet: number; cubicMeters: number; totalCost: number } {
  const t = Math.max(0, Number(params.thickIn) || 0);
  const w = Math.max(0, Number(params.widthIn) || 0);
  const l = Math.max(0, Number(params.lengthFt) || 0);
  const q = Math.max(0, Number(params.qty) || 0);
  const price = Math.max(0, Number(params.pricePerBf) || 0);
  const boardFeet = ((t * w * l) / 12) * q;
  return {
    boardFeet,
    cubicMeters: boardFeet * 0.00235974,
    totalCost: boardFeet * price,
  };
}

export function calcPwm(
  freqHz: number,
  dutyPct: number
): { periodMs: number; onMs: number; offMs: number; clampedDuty: number; servoAngleDeg: number | null } | null {
  if (!isValidFinite(freqHz) || !isValidFinite(dutyPct) || freqHz <= 0) return null;
  const clampedDuty = Math.max(0, Math.min(100, dutyPct));
  const periodMs = 1000 / freqHz;
  const onMs = periodMs * (clampedDuty / 100);
  const offMs = periodMs - onMs;

  // Classic hobby servo pulse window: 50Hz (20ms period), 1.0ms = 0deg, 2.0ms = 180deg
  const servoAngleDeg =
    Math.abs(freqHz - 50) <= 5
      ? Math.max(0, Math.min(180, ((onMs - 1) / 1) * 180))
      : null;

  return { periodMs, onMs, offMs, clampedDuty, servoAngleDeg };
}

const E24_SERIES = [
  10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91,
];

export const RESISTOR_COLORS: Record<
  string,
  { val: number; mult: number; tol?: number; hex: string; label: string }
> = {
  black: { val: 0, mult: 1, hex: '#18181B', label: 'Black' },
  brown: { val: 1, mult: 10, tol: 1, hex: '#7C3F19', label: 'Brown' },
  red: { val: 2, mult: 100, tol: 2, hex: '#DC2626', label: 'Red' },
  orange: { val: 3, mult: 1000, hex: '#EA580C', label: 'Orange' },
  yellow: { val: 4, mult: 10000, hex: '#EAB308', label: 'Yellow' },
  green: { val: 5, mult: 100000, tol: 0.5, hex: '#16A34A', label: 'Green' },
  blue: { val: 6, mult: 1000000, tol: 0.25, hex: '#2563EB', label: 'Blue' },
  violet: { val: 7, mult: 10000000, tol: 0.1, hex: '#7C3AED', label: 'Violet' },
  gray: { val: 8, mult: 100000000, tol: 0.05, hex: '#6B7280', label: 'Gray' },
  white: { val: 9, mult: 1000000000, hex: '#F8FAFC', label: 'White' },
  gold: { val: -1, mult: 0.1, tol: 5, hex: '#D4AF37', label: 'Gold' },
  silver: { val: -1, mult: 0.01, tol: 10, hex: '#94A3B8', label: 'Silver' },
};

const DIGIT_TO_COLOR = [
  'black',
  'brown',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'violet',
  'gray',
  'white',
];

export function formatResistance(ohms: number): string {
  if (!isValidFinite(ohms) || ohms < 0) return '—';
  if (ohms >= 1_000_000) return `${formatNumber(ohms / 1_000_000, 2)} MΩ`;
  if (ohms >= 1_000) return `${formatNumber(ohms / 1_000, 2)} kΩ`;
  return `${formatNumber(ohms, 2)} Ω`;
}

export function findNearestE24(ohms: number): number {
  if (!isValidFinite(ohms) || ohms <= 0) return 0;
  const exp = Math.floor(Math.log10(ohms)) - 1;
  let best = Number.POSITIVE_INFINITY;
  for (let e = exp; e <= exp + 2; e++) {
    for (const base of E24_SERIES) {
      const candidate = Number((base * Math.pow(10, e)).toPrecision(4));
      if (candidate >= ohms - 1e-9 && candidate < best) best = candidate;
    }
  }
  return Number.isFinite(best) ? best : Math.ceil(ohms);
}

export function ohmsToBands4(ohms: number): [string, string, string, string] {
  if (!isValidFinite(ohms) || ohms < 1) {
    return ['black', 'black', 'black', 'gold'];
  }
  if (ohms < 10) {
    const scaled = Math.round(ohms * 10);
    const s = String(Math.min(99, scaled)).padStart(2, '0');
    return [DIGIT_TO_COLOR[Number(s[0])], DIGIT_TO_COLOR[Number(s[1])], 'gold', 'gold'];
  }
  const exp = Math.floor(Math.log10(ohms)) - 1;
  const digits = Math.round(ohms / Math.pow(10, exp));
  const normalizedDigits = digits >= 100 ? Math.round(digits / 10) : digits;
  const normalizedExp = digits >= 100 ? exp + 1 : exp;
  const s = String(normalizedDigits).padStart(2, '0');
  const multColor = DIGIT_TO_COLOR[Math.max(0, Math.min(9, normalizedExp))] || 'black';
  return [DIGIT_TO_COLOR[Number(s[0])], DIGIT_TO_COLOR[Number(s[1])], multColor, 'gold'];
}

export function decodeResistorBands(bands: {
  b1: string;
  b2: string;
  b3?: string;
  mult: string;
  tol: string;
  mode: 4 | 5;
}): { ohms: number; tolerancePct: number; formatted: string } {
  const d1 = Math.max(0, RESISTOR_COLORS[bands.b1]?.val ?? 0);
  const d2 = Math.max(0, RESISTOR_COLORS[bands.b2]?.val ?? 0);
  const d3 = Math.max(0, RESISTOR_COLORS[bands.b3 ?? 'black']?.val ?? 0);
  const mult = RESISTOR_COLORS[bands.mult]?.mult ?? 1;
  const tolerancePct = RESISTOR_COLORS[bands.tol]?.tol ?? 5;

  const base = bands.mode === 5 ? d1 * 100 + d2 * 10 + d3 : d1 * 10 + d2;
  const ohms = Number((base * mult).toPrecision(6));
  return { ohms, tolerancePct, formatted: formatResistance(ohms) };
}

export function calcLedResistor(
  supplyV: number,
  forwardV: number,
  currentMa: number
):
  | {
      exactOhms: number;
      e24Ohms: number;
      watts: number;
      recommendedWattRating: string;
      bands: [string, string, string, string];
    }
  | { error: string } {
  if (!isValidFinite(supplyV) || !isValidFinite(forwardV) || !isValidFinite(currentMa)) {
    return { error: 'Enter valid numeric values.' };
  }
  if (currentMa <= 0) return { error: 'LED current must be greater than 0 mA.' };
  const dropV = supplyV - forwardV;
  if (dropV <= 0) {
    return { error: `Supply (${supplyV}V) must exceed LED forward voltage (${forwardV}V).` };
  }

  const exactOhms = dropV / (currentMa / 1000);
  const e24Ohms = findNearestE24(exactOhms);
  const watts = (dropV * dropV) / e24Ohms;
  const recommendedWattRating = watts <= 0.15 ? '1/4W' : watts <= 0.35 ? '1/2W' : watts <= 0.7 ? '1W' : '2W+';

  return {
    exactOhms,
    e24Ohms,
    watts,
    recommendedWattRating,
    bands: ohmsToBands4(e24Ohms),
  };
}

export function calcGearRatio(
  driveTeeth: number,
  drivenTeeth: number,
  inputRpm: number
): { ratio: number; outputRpm: number; torqueMultiplier: number } | null {
  if (
    !isValidFinite(driveTeeth) ||
    !isValidFinite(drivenTeeth) ||
    !isValidFinite(inputRpm) ||
    driveTeeth <= 0 ||
    drivenTeeth <= 0 ||
    inputRpm < 0
  ) {
    return null;
  }
  const ratio = drivenTeeth / driveTeeth;
  return { ratio, outputRpm: inputRpm / ratio, torqueMultiplier: ratio };
}

export function calcRCCharge(
  ohms: number,
  microFarads: number
): { tauSec: number; fullChargeSec: number; steps: Array<{ mult: number; sec: number; pct: number }> } | null {
  if (!isValidFinite(ohms) || !isValidFinite(microFarads) || ohms <= 0 || microFarads <= 0) {
    return null;
  }
  const tauSec = (ohms * microFarads) / 1_000_000;
  const steps = [1, 2, 3, 4, 5].map((mult) => ({
    mult,
    sec: tauSec * mult,
    pct: (1 - Math.exp(-mult)) * 100,
  }));
  return { tauSec, fullChargeSec: tauSec * 5, steps };
}

export function calcSpringRate(
  wireDiaIn: number,
  outerDiaIn: number,
  activeCoils: number,
  shearModPsi = 11_500_000
): { rateLbPerIn: number; meanDiaIn: number } | null {
  if (
    !isValidFinite(wireDiaIn) ||
    !isValidFinite(outerDiaIn) ||
    !isValidFinite(activeCoils) ||
    !isValidFinite(shearModPsi) ||
    wireDiaIn <= 0 ||
    activeCoils <= 0 ||
    shearModPsi <= 0 ||
    outerDiaIn <= wireDiaIn * 2
  ) {
    return null;
  }
  const meanDiaIn = outerDiaIn - wireDiaIn;
  const rateLbPerIn = (shearModPsi * Math.pow(wireDiaIn, 4)) / (8 * Math.pow(meanDiaIn, 3) * activeCoils);
  return { rateLbPerIn, meanDiaIn };
}
