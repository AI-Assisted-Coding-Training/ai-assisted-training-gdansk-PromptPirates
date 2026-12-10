import { FIBONACCI_CARDS } from "./fibonacciDeck.js";

const SOUND_ASSETS = Object.freeze({
  highestCard: new URL("./assets/highest-card.wav", import.meta.url).href,
  outlier: new URL("./assets/outlier-cannon.wav", import.meta.url).href
});

export function getRevealSoundEffects(voteValues) {
  const positions = voteValues
    .map((value) => FIBONACCI_CARDS.indexOf(value))
    .filter((position) => position !== -1);
  const outliers = positions.flatMap((position, index) =>
    positions.every((other, otherIndex) =>
      otherIndex === index || Math.abs(position - other) >= 2
    )
      ? [index]
      : []
  );
  const outlierIndex = outliers[0];
  const remaining = positions.filter((_, index) => index !== outlierIndex);
  const isOutlier = positions.length >= 3 &&
    outliers.length === 1 &&
    remaining.every((position, index) =>
      remaining.slice(index + 1).every((other) => Math.abs(position - other) <= 1)
    );

  return {
    highestCard: voteValues.includes("89"),
    outlier: isOutlier
  };
}

export function playRevealSound(effect) {
  const source = SOUND_ASSETS[effect];
  if (!source) throw new RangeError(`Unknown reveal sound: ${effect}`);

  const audio = new Audio(source);
  return audio.play();
}

export function playRevealEffects(voteValues, soundEnabled, playSound = playRevealSound) {
  if (!soundEnabled) return Promise.resolve([]);

  const effects = Object.entries(getRevealSoundEffects(voteValues))
    .filter(([, applies]) => applies)
    .map(([effect]) => effect);
  return Promise.all(effects.map((effect) =>
    Promise.resolve().then(() => playSound(effect))
  ));
}
