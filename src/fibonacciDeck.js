export const FIBONACCI_CARDS = Object.freeze([
  "0", "1", "2", "3", "5", "8", "13", "21", "34", "55", "89"
]);

export const VOTING_CARDS = Object.freeze([
  ...FIBONACCI_CARDS.map((value) => Object.freeze({
    value,
    label: value,
    kind: "number"
  })),
  Object.freeze({ value: "?", label: "Question mark", kind: "special" }),
  Object.freeze({ value: "☕", label: "Coffee break", kind: "coffee" })
]);
