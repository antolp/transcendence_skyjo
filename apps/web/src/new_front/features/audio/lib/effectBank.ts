import { EFFECTS } from "../audio.constants";
import type { EffectName } from "../audio.types";
import { loadSound } from "./loadSound";

// Every variant of every effect, decoded and ready to play.
export type EffectBank = ReadonlyMap<EffectName, readonly AudioBuffer[]>;

const EFFECT_NAMES: readonly EffectName[] = ["card", "pop", "turnStart"];

export async function loadEffectBank(context: BaseAudioContext): Promise<EffectBank> {
  const bank = new Map<EffectName, readonly AudioBuffer[]>();
  await Promise.all(
    EFFECT_NAMES.map(async name => {
      const variants = EFFECTS[name].urls.map(url => loadSound(context, url));
      bank.set(name, await Promise.all(variants));
    }),
  );
  return bank;
}

// One of the variants of an effect, picked at random.
export function pickVariant(bank: EffectBank, name: EffectName): AudioBuffer | undefined {
  const variants = bank.get(name) ?? [];
  return variants[Math.floor(Math.random() * variants.length)];
}
