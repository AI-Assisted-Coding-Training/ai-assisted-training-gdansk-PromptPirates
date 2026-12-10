const rowingBoat = new URL("./assets/rowing-boat.svg", import.meta.url).href;
const sailboat = new URL("./assets/sailboat.svg", import.meta.url).href;
const pirateShip = new URL("./assets/pirate-ship.svg", import.meta.url).href;
const cannonShip = new URL("./assets/cannon-ship.svg", import.meta.url).href;
const questionFlag = new URL("./assets/question-flag.svg", import.meta.url).href;
const coffeeCup = new URL("./assets/coffee-cup.svg", import.meta.url).href;

export const VOTE_ARTWORK = Object.freeze({
  "0": Object.freeze({ src: rowingBoat, alt: "A small rowing boat on calm water" }),
  "1": Object.freeze({ src: rowingBoat, alt: "A small rowing boat on calm water" }),
  "2": Object.freeze({ src: rowingBoat, alt: "A small rowing boat on calm water" }),
  "3": Object.freeze({ src: rowingBoat, alt: "A small rowing boat on calm water" }),
  "5": Object.freeze({ src: sailboat, alt: "A little sailboat on gentle waves" }),
  "8": Object.freeze({ src: sailboat, alt: "A little sailboat on gentle waves" }),
  "13": Object.freeze({ src: pirateShip, alt: "A sailing pirate ship on the sea" }),
  "21": Object.freeze({ src: pirateShip, alt: "A sailing pirate ship on the sea" }),
  "34": Object.freeze({ src: pirateShip, alt: "A sailing pirate ship on the sea" }),
  "55": Object.freeze({ src: pirateShip, alt: "A sailing pirate ship on the sea" }),
  "89": Object.freeze({ src: cannonShip, alt: "A pirate ship firing its cannons" }),
  "?": Object.freeze({ src: questionFlag, alt: "A question mark on a pirate flag" }),
  "☕": Object.freeze({ src: coffeeCup, alt: "A cup of coffee" })
});

export function getVotePresentation(value) {
  return {
    artwork: VOTE_ARTWORK[value] ?? null,
    displayValue: value === "☕" ? "Coffee break" : value
  };
}
