const NAME_ADJECTIVES = [
  "Bold", "Cheerful", "Clever", "Daring", "Fearless", "Jolly", "Lucky",
  "Merry", "Mighty", "Plucky", "Rowdy", "Salty", "Sandy", "Stormy", "Swift"
];

const NAME_NOUNS = [
  "Anchor", "Barnacle", "Blackwake", "Broadside", "Buccaneer", "Captain",
  "Corsair", "Cutlass", "Deckhand", "Galleon", "Parrot", "Seadog", "Sparrow",
  "Tide", "Treasure"
];

const PIRATE_AVATARS = [
  { symbol: "🏴‍☠️", label: "pirate flag" },
  { symbol: "🦜", label: "parrot" },
  { symbol: "⚓", label: "anchor" },
  { symbol: "🗡️", label: "cutlass" },
  { symbol: "💀", label: "skull" },
  { symbol: "🏴", label: "black flag" },
  { symbol: "🧭", label: "compass" },
  { symbol: "🚢", label: "pirate ship" }
];

export function createPirateName(random = Math.random) {
  const adjective = NAME_ADJECTIVES[Math.min(
    Math.floor(random() * NAME_ADJECTIVES.length),
    NAME_ADJECTIVES.length - 1
  )];
  const noun = NAME_NOUNS[Math.min(
    Math.floor(random() * NAME_NOUNS.length),
    NAME_NOUNS.length - 1
  )];
  return `${adjective} ${noun}`;
}

export function pirateAvatarFor(participantId) {
  let hash = 2166136261;
  for (const character of String(participantId)) {
    hash = Math.imul(hash ^ character.codePointAt(0), 16777619);
  }
  return PIRATE_AVATARS[(hash >>> 0) % PIRATE_AVATARS.length];
}
