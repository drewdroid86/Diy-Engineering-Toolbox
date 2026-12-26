import { describe, expect, it } from 'vitest';
import {
  formatNumber,
  solveOhmsLaw,
  convertUnit,
  parseInchFraction,
  formatNearestFraction,
  calcSlope,
  calcShelfSag,
  calcBeamLoad,
  calcPipeFriction,
  calcFlowRate,
  calcConcrete,
  calcBoardFoot,
  calcPwm,
  findNearestE24,
  ohmsToBands4,
  decodeResistorBands,
  calcLedResistor,
  calcGearRatio,
  calcRCCharge,
  calcSpringRate,
} from './formulas';

describe('formatNumber', () => {
  it('handles null, undefined, NaN, and Infinity safely', () => {
    expect(formatNumber(null)).toBe('—');
    expect(formatNumber(undefined)).toBe('—');
    expect(formatNumber(Number.NaN)).toBe('—');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('—');
  });

  it('respects precision and trims trailing zeros cleanly when requested', () => {
    expect(formatNumber(12.3456, 2)).toBe('12.35');
    expect(formatNumber(5, 2)).toBe('5');
    expect(formatNumber(5.1, 3)).toBe('5.1');
  });
});

describe('solveOhmsLaw', () => {
  it('solves R and P when V and I are provided', () => {
    const res = solveOhmsLaw({ v: 12, i: 2, r: null }, ['v', 'i']);
    expect(res.r).toBeCloseTo(6, 5);
    expect(res.p).toBeCloseTo(24, 5);
    expect(res.error).toBeUndefined();
  });

  it('solves I and P when V and R are provided', () => {
    const res = solveOhmsLaw({ v: 10, i: 99, r: 5 }, ['v', 'r']);
    expect(res.i).toBeCloseTo(2, 5);
    expect(res.p).toBeCloseTo(20, 5);
  });

  it('solves V and P when I and R are provided (re-editing after prior solve)', () => {
    const res = solveOhmsLaw({ v: 999, i: 0.5, r: 100 }, ['i', 'r']);
    expect(res.v).toBeCloseTo(50, 5);
    expect(res.p).toBeCloseTo(25, 5);
  });

  it('guards zero resistance and zero current against division by zero', () => {
    const zeroR = solveOhmsLaw({ v: 12, r: 0 }, ['v', 'r']);
    expect(zeroR.i).toBeNull();
    expect(zeroR.p).toBeNull();
    expect(zeroR.error).toMatch(/resistance/i);

    const zeroI = solveOhmsLaw({ v: 12, i: 0 }, ['v', 'i']);
    expect(zeroI.r).toBeNull();
    expect(zeroI.p).toBe(0);
    expect(zeroI.error).toMatch(/current/i);
  });

  it('rejects negative values gracefully', () => {
    const neg = solveOhmsLaw({ v: -5, r: 10 }, ['v', 'r']);
    expect(neg.error).toBeDefined();
    expect(neg.i).toBeNull();
  });
});

describe('convertUnit', () => {
  it('converts temperature accurately across C, F, and K', () => {
    expect(convertUnit(32, 'temp', 'F', 'K')).toBeCloseTo(273.15, 2);
    expect(convertUnit(212, 'temp', 'F', 'K')).toBeCloseTo(373.15, 2);
    expect(convertUnit(300, 'temp', 'K', 'F')).toBeCloseTo(80.33, 2);
    expect(convertUnit(0, 'temp', 'C', 'F')).toBeCloseTo(32, 4);
    expect(convertUnit(100, 'temp', 'C', 'K')).toBeCloseTo(373.15, 2);
    expect(convertUnit(273.15, 'temp', 'K', 'C')).toBeCloseTo(0, 4);
  });

  it('converts length, mass, area, volume, and torque accurately', () => {
    expect(convertUnit(1, 'length', 'in', 'mm')).toBeCloseTo(25.4, 4);
    expect(convertUnit(1, 'mass', 'lb', 'kg')).toBeCloseTo(0.453592, 4);
    expect(convertUnit(1, 'area', 'ft2', 'm2')).toBeCloseTo(0.092903, 4);
    expect(convertUnit(1, 'volume', 'gal', 'L')).toBeCloseTo(3.78541, 3);
    expect(convertUnit(1, 'torque', 'Nm', 'ftlbf')).toBeCloseTo(0.737562, 4);
  });

  it('returns null for NaN or unknown units', () => {
    expect(convertUnit(Number.NaN, 'length', 'm', 'ft')).toBeNull();
    expect(convertUnit(10, 'length', 'm', 'furlong')).toBeNull();
  });
});

describe('fraction helpers', () => {
  it('parses mixed numbers, fractions, quotes, decimals, and zero', () => {
    expect(parseInchFraction('3 5/16')).toBeCloseTo(3.3125, 5);
    expect(parseInchFraction('3 5/16"')).toBeCloseTo(3.3125, 5);
    expect(parseInchFraction('5/8')).toBeCloseTo(0.625, 5);
    expect(parseInchFraction('2.5')).toBeCloseTo(2.5, 5);
    expect(parseInchFraction('0')).toBe(0);
  });

  it('rejects divide-by-zero fractions and garbage text', () => {
    expect(parseInchFraction('3 1/0')).toBeNull();
    expect(parseInchFraction('5/0')).toBeNull();
    expect(parseInchFraction('abc')).toBeNull();
    expect(parseInchFraction('')).toBeNull();
    expect(parseInchFraction('-2')).toBeNull();
  });

  it('formats nearest reduced fraction', () => {
    expect(formatNearestFraction(3.3125, 16)).toBe('3 5/16"');
    expect(formatNearestFraction(1.5, 16)).toBe('1 1/2"');
    expect(formatNearestFraction(2.0, 16)).toBe('2"');
    expect(formatNearestFraction(0.25, 16)).toBe('1/4"');
  });
});

describe('civil and woodworking formulas', () => {
  it('calculates slope, pitch, hypotenuse, and ADA ramp compliance', () => {
    const ada = calcSlope(1, 12);
    expect(ada).not.toBeNull();
    expect(ada!.angleDeg).toBeCloseTo(4.7636, 3);
    expect(ada!.gradePct).toBeCloseTo(8.3333, 3);
    expect(ada!.pitchPer12).toBeCloseTo(1, 4);
    expect(ada!.adaCompliant).toBe(true);
    expect(ada!.hypotenuse).toBeCloseTo(Math.hypot(1, 12), 4);

    const steep = calcSlope(6, 12);
    expect(steep!.adaCompliant).toBe(false);
    expect(calcSlope(1, 0)).toBeNull();
  });

  it('calculates shelf sag safely and classifies status', () => {
    const sag = calcShelfSag({ loadLb: 50, spanIn: 36, thickIn: 0.75, depthIn: 11.25, species: 'pine' });
    expect(sag).not.toBeNull();
    expect(sag!.deflectionIn).toBeGreaterThan(0);
    expect(['safe', 'borderline', 'sag']).toContain(sag!.status);

    expect(calcShelfSag({ loadLb: 50, spanIn: 36, thickIn: 0, depthIn: 12, species: 'pine' })).toBeNull();
  });

  it('guards beam load, pipe friction, and flow rate against zero inputs', () => {
    expect(calcBeamLoad(1000, 12, 0, 100)).toBeNull();
    const beam = calcBeamLoad(1000, 12, 29000000, 100);
    expect(beam!.maxMomentFtLb).toBeCloseTo(3000, 2);

    expect(calcPipeFriction(100, 0, 100, 140)).toBeNull();
    const pipe = calcPipeFriction(100, 2, 100, 140);
    expect(pipe!.headLossFt).toBeGreaterThan(0);
    expect(pipe!.psiLoss).toBeCloseTo(pipe!.headLossFt * 0.4335, 3);

    expect(calcFlowRate(0, 5)).toBeNull();
    const flow = calcFlowRate(2, 5);
    expect(flow!.flowGpm).toBeCloseTo(48.96, 1);
  });

  it('calculates concrete slab and post holes with waste factor', () => {
    const slab = calcConcrete({ mode: 'slab', lengthFt: 10, widthFt: 8, depthIn: 4, bagSizeLb: 60, includeWaste: true });
    expect(slab.cubicFeet).toBeCloseTo(29.333, 2);
    expect(slab.cubicYards).toBeCloseTo(1.086, 2);
    expect(slab.bags).toBe(66);

    const posts = calcConcrete({ mode: 'post', postDiaIn: 10, postDepthIn: 30, postCount: 4, bagSizeLb: 80, includeWaste: false });
    expect(posts.bags).toBeGreaterThan(0);
  });

  it('calculates board foot and cost accurately', () => {
    const bf = calcBoardFoot({ thickIn: 1, widthIn: 6, lengthFt: 8, qty: 3, pricePerBf: 5 });
    expect(bf.boardFeet).toBeCloseTo(12, 4);
    expect(bf.totalCost).toBeCloseTo(60, 4);
  });
});

describe('electronics and mechanical formulas', () => {
  it('clamps PWM duty cycle and rejects non-positive frequency', () => {
    expect(calcPwm(0, 50)).toBeNull();
    expect(calcPwm(-100, 50)).toBeNull();

    const clamped = calcPwm(1000, 150);
    expect(clamped!.clampedDuty).toBe(100);
    expect(clamped!.offMs).toBe(0);

    const servo = calcPwm(50, 7.5);
    expect(servo!.periodMs).toBeCloseTo(20, 4);
    expect(servo!.servoAngleDeg).toBeCloseTo(90, 1);
  });

  it('decodes 4-band and 5-band resistors and finds E24 matches', () => {
    const r4 = decodeResistorBands({ b1: 'brown', b2: 'black', mult: 'red', tol: 'gold', mode: 4 });
    expect(r4.ohms).toBe(1000);
    expect(r4.tolerancePct).toBe(5);
    expect(r4.formatted).toBe('1 kΩ');

    const r5 = decodeResistorBands({ b1: 'red', b2: 'red', b3: 'black', mult: 'black', tol: 'brown', mode: 5 });
    expect(r5.ohms).toBe(220);

    expect(findNearestE24(140)).toBe(150);
    expect(ohmsToBands4(1000)).toEqual(['brown', 'black', 'red', 'gold']);
  });

  it('calculates LED resistor and flags low supply voltage', () => {
    const ok = calcLedResistor(5, 2.2, 20);
    expect('error' in ok).toBe(false);
    if (!('error' in ok)) {
      expect(ok.exactOhms).toBeCloseTo(140, 2);
      expect(ok.e24Ohms).toBe(150);
      expect(ok.recommendedWattRating).toBe('1/4W');
    }

    const bad = calcLedResistor(2, 3.2, 20);
    expect('error' in bad).toBe(true);
  });

  it('guards gear ratio, RC charge, and spring rate', () => {
    expect(calcGearRatio(0, 40, 3000)).toBeNull();
    const g = calcGearRatio(10, 40, 3000);
    expect(g!.ratio).toBe(4);
    expect(g!.outputRpm).toBe(750);
    expect(g!.torqueMultiplier).toBe(4);

    expect(calcRCCharge(-1, 100)).toBeNull();
    const rc = calcRCCharge(1000, 100);
    expect(rc!.tauSec).toBeCloseTo(0.1, 4);
    expect(rc!.steps).toHaveLength(5);

    expect(calcSpringRate(0.1, 0.2, 8)).toBeNull(); // outer <= wire*2
    const sp = calcSpringRate(0.1, 1.0, 10);
    expect(sp!.rateLbPerIn).toBeGreaterThan(0);
  });
});
