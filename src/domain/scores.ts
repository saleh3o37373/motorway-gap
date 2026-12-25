import type { CarSpec } from '../types';

export interface ValidatedRunInput {
  readonly playerName: string;
  readonly score: number;
  readonly closeCalls: number;
  readonly topSpeedMph: number;
  readonly distanceTenths: number;
  readonly maxCombo: number;
  readonly carSpec: CarSpec;
}

export class ScoreValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScoreValidationError';
  }
}

const VALID_SPECS = new Set<CarSpec>(['crimson', 'midnight', 'emerald', 'sunset']);
const NAME_RE = /^[A-Za-z0-9 _-]+$/;

export function validateRunSubmission(raw: Record<string, unknown>): ValidatedRunInput {
  const playerName = String(raw.playerName ?? '')
    .trim()
    .replace(/\s+/g, ' ');

  if (playerName.length < 2 || playerName.length > 20 || !NAME_RE.test(playerName)) {
    throw new ScoreValidationError(
      'Driver tag must be 2–20 characters (letters, numbers, spaces, _ or -).'
    );
  }

  const score = Number(raw.score);
  const closeCalls = Number(raw.closeCalls ?? 0);
  const topSpeedMph = Number(raw.topSpeedMph ?? 100);
  const distanceTenths = Number(raw.distanceTenths ?? 0);
  const maxCombo = Number(raw.maxCombo ?? 1);
  const carSpec = String(raw.carSpec ?? 'crimson').trim() as CarSpec;

  if (!Number.isInteger(score) || score < 1 || score > 5_000_000) {
    throw new ScoreValidationError('Score must be an integer between 1 and 5,000,000.');
  }
  if (!Number.isInteger(closeCalls) || closeCalls < 0 || closeCalls > 5000) {
    throw new ScoreValidationError('Close calls must be between 0 and 5000.');
  }
  if (!Number.isInteger(topSpeedMph) || topSpeedMph < 60 || topSpeedMph > 260) {
    throw new ScoreValidationError('Top speed must be between 60 and 260 MPH.');
  }
  if (!Number.isInteger(distanceTenths) || distanceTenths < 0 || distanceTenths > 50_000) {
    throw new ScoreValidationError('Distance value is out of range.');
  }
  if (!Number.isInteger(maxCombo) || maxCombo < 1 || maxCombo > 500) {
    throw new ScoreValidationError('Max combo must be between 1 and 500.');
  }
  if (!VALID_SPECS.has(carSpec)) {
    throw new ScoreValidationError('Invalid car specification.');
  }

  // Plausibility anti-cheat check (accounts for 258 MPH Overdrive 3.0x, Heat 3 1.5x, COP GAP, Slingshot & Mirror Graze)
  const effectiveMaxCombo = Math.min(maxCombo, closeCalls + 1);
  const rampCalls = Math.max(0, effectiveMaxCombo - 1);
  const plateauCalls = Math.max(0, closeCalls - rampCalls);
  const comboSum = (rampCalls * (effectiveMaxCombo + 2)) / 2 + plateauCalls * effectiveMaxCombo;
  const maxCallScore = Math.round(comboSum * 1890 + closeCalls * 4050);
  const maxPlausible = distanceTenths * 1250 + maxCallScore + 12000;
  if (score > maxPlausible) {
    throw new ScoreValidationError('Score failed server plausibility check.');
  }

  return {
    playerName,
    score,
    closeCalls,
    topSpeedMph,
    distanceTenths,
    maxCombo,
    carSpec,
  };
}
