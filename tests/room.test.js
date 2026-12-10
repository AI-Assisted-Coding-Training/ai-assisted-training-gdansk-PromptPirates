import assert from "node:assert/strict";
import { effectScope, shallowRef, watch } from "vue";
import { afterEach, test } from "node:test";
import { FIBONACCI_CARDS, VOTING_CARDS } from "../src/fibonacciDeck.js";
import { createPirateName, pirateAvatarFor } from "../src/pirateIdentity.js";
import { getRevealSoundEffects, playRevealEffects } from "../src/revealSounds.js";
import { getVotePresentation, VOTE_ARTWORK } from "../src/voteArtwork.js";
import { REVEAL_ANIMATION_DURATION_MS, useRevealAnimation } from "../src/useRevealAnimation.js";
import { VOTE_CONFIRMATION_TIMEOUT_MS, useRoom } from "../src/useRoom.js";

test("every voting card maps to themed artwork, from rowboat to cannon ship", () => {
  for (const card of VOTING_CARDS) {
    assert.ok(VOTE_ARTWORK[card.value], `missing artwork for ${card.value}`);
    assert.ok(VOTE_ARTWORK[card.value].src);
    assert.ok(VOTE_ARTWORK[card.value].alt);
    assert.equal(getVotePresentation(card.value).artwork, VOTE_ARTWORK[card.value]);
  }
  assert.match(VOTE_ARTWORK[FIBONACCI_CARDS[0]].src, /rowing-boat\.svg$/);
  assert.match(VOTE_ARTWORK[FIBONACCI_CARDS.at(-1)].src, /cannon-ship\.svg$/);
});

test("revealed vote text remains available without mapped artwork", () => {
  assert.deepEqual(getVotePresentation("unmapped-value"), {
    artwork: null,
    displayValue: "unmapped-value"
  });
  assert.equal(getVotePresentation("☕").displayValue, "Coffee break");
});

test("reveal sound rules detect the highest card once and a unique distant outlier", () => {
  assert.deepEqual(getRevealSoundEffects(["89", "89"]), {
    highestCard: true,
    outlier: false
  });
  assert.deepEqual(getRevealSoundEffects(["8"]), {
    highestCard: false,
    outlier: false
  });
  assert.deepEqual(getRevealSoundEffects(["3", "3", "5", "21", "?", "☕"]), {
    highestCard: false,
    outlier: true
  });
});

test("outlier sound ignores special cards and requires one outlier and three numeric votes", () => {
  assert.equal(getRevealSoundEffects(["3", "21", "?"]).outlier, false);
  assert.equal(getRevealSoundEffects(["3", "5", "8", "13"]).outlier, false);
  assert.equal(getRevealSoundEffects(["0", "3", "21", "55"]).outlier, false);
});

test("reveal effects play once per qualifying trigger and remain participant-local", async () => {
  const played = [];
  await playRevealEffects(["89", "3", "3", "5"], true,
    async (effect) => played.push(effect));
  assert.deepEqual(played, ["highestCard", "outlier"]);

  const muted = [];
  await playRevealEffects(["89", "3", "3", "5", "21"], false,
    async (effect) => muted.push(effect));
  assert.deepEqual(muted, []);
});

test("reveal effect playback failures reject so the UI can report them", async () => {
  await assert.rejects(
    playRevealEffects(["89"], true, async () => {
      throw new Error("Audio playback blocked");
    }),
    /Audio playback blocked/
  );
});

test("reveal animation is local to the revealed transition and lasts two seconds", () => {
  const roomState = shallowRef({ revealed: false });
  let timerCallback;
  let timerDelay;
  let clearCount = 0;
  const scope = effectScope();
  let animation;
  scope.run(() => {
    animation = useRevealAnimation(roomState, {
      timers: {
        set(callback, delay) {
          timerCallback = callback;
          timerDelay = delay;
          return 1;
        },
        clear() { clearCount += 1; }
      },
      motionQuery: null
    });
  });

  roomState.value = { revealed: true };
  assert.equal(animation.isActive.value, true);
  assert.equal(timerDelay, REVEAL_ANIMATION_DURATION_MS);
  assert.equal(timerDelay, 2000);
  timerCallback();
  assert.equal(animation.isActive.value, false);
  assert.equal(clearCount, 0);
  scope.stop();
});

test("skipping a reveal animation affects only that participant", () => {
  const firstState = shallowRef({ revealed: false });
  const secondState = shallowRef({ revealed: false });
  const scopes = [effectScope(), effectScope()];
  const animations = scopes.map((scope, index) => {
    let animation;
    scope.run(() => {
      animation = useRevealAnimation([firstState, secondState][index], {
        timers: { set: () => index, clear() {} },
        motionQuery: null
      });
    });
    return animation;
  });

  firstState.value = { revealed: true };
  secondState.value = { revealed: true };
  animations[0].stop();
  assert.equal(animations[0].isActive.value, false);
  assert.equal(animations[1].isActive.value, true);
  scopes.forEach((scope) => scope.stop());
});

test("reduced motion bypasses or stops the reveal animation", () => {
  const roomState = shallowRef({ revealed: false });
  let motionChange;
  let timerCount = 0;
  let clearCount = 0;
  const motionQuery = {
    matches: false,
    addEventListener(_name, listener) { motionChange = listener; },
    removeEventListener() {}
  };
  const scope = effectScope();
  let animation;
  scope.run(() => {
    animation = useRevealAnimation(roomState, {
      timers: {
        set() { timerCount += 1; return timerCount; },
        clear() { clearCount += 1; }
      },
      motionQuery
    });
  });

  roomState.value = { revealed: true };
  assert.equal(animation.isActive.value, true);
  motionQuery.matches = true;
  motionChange({ matches: true });
  assert.equal(animation.isActive.value, false);
  assert.equal(clearCount, 1);

  roomState.value = { revealed: false };
  roomState.value = { revealed: true };
  assert.equal(animation.isActive.value, false);
  assert.equal(timerCount, 1);
  scope.stop();
});

const globalNames = ["window", "location", "history", "document", "navigator",
  "WebSocket", "setTimeout", "clearTimeout"];
const originals = new Map(globalNames.map((name) =>
  [name, Object.getOwnPropertyDescriptor(globalThis, name)]));

afterEach(() => {
  for (const [name, descriptor] of originals) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete globalThis[name];
  }
});

function openApp(query = "") {
  const sockets = [];
  const timers = new Map();
  const events = new Map();
  let timerId = 0;
  class Socket {
    constructor(url) {
      this.url = new URL(url);
      this.readyState = Socket.OPEN;
      this.listeners = new Map();
      this.sent = [];
      sockets.push(this);
    }
    addEventListener(type, callback) {
      this.listeners.set(type, callback);
    }
    emit(type, event) {
      this.listeners.get(type)?.(event);
    }
    message(message) {
      this.emit("message", { data: JSON.stringify(message) });
    }
    send(message) {
      this.sent.push(JSON.parse(message));
    }
    close() {
      this.closed = true;
      this.readyState = Socket.CLOSED;
    }
  }
  Socket.OPEN = 1;
  Socket.CLOSING = 2;
  Socket.CLOSED = 3;
  const location = { href: `https://example.com/poker/index.html${query}` };
  const input = { focus() { this.focused = true; }, select() { this.selected = true; } };
  const environment = {
    location,
    WebSocket: Socket,
    window: {
      addEventListener(name, callback) { events.set(name, callback); },
      removeEventListener(name, callback) {
        if (events.get(name) === callback) events.delete(name);
      }
    },
    document: { getElementById: () => input },
    history: { pushState(_state, _title, url) { location.href = String(url); } },
    navigator: { clipboard: { async writeText() { throw new Error("Clipboard blocked"); } } },
    setTimeout(callback, delay) {
      timers.set(++timerId, { callback, delay });
      return timerId;
    },
    clearTimeout(id) { timers.delete(id); }
  };
  for (const [name, value] of Object.entries(environment)) {
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  const app = useRoom();
  return { app, sockets, timers, events, input, location };
}

function welcome(socket, id, users, hostId = id) {
  socket.message({ type: "welcome", userId: id });
  socket.message({ type: "state", hostId, revealed: false, votes: null, users });
}

test("another participant's private vote updates participation without exposing its value", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  const users = [{ id: "host", name: "Captain", hasVoted: false },
    { id: "mate", name: "Matey", hasVoted: false }];
  welcome(socket, "mate", users, "host");
  const participation = [];
  const stop = watch(app.participants, (participants) => {
    participation.push(participants.map(({ id, hasVoted }) => ({ id, hasVoted })));
  }, { flush: "sync" });

  const voted = [{ ...users[0], hasVoted: true }, users[1]];
  socket.message({ type: "state", hostId: "host", users: voted, revealed: false, votes: null });
  assert.deepEqual(participation, [[
    { id: "host", hasVoted: true },
    { id: "mate", hasVoted: false }
  ]]);
  assert.equal(app.roomState.value.votes, null);
  assert.deepEqual(app.revealedVotes.value, []);
  assert.equal(app.selectedCard.value, null);

  const privateState = app.roomState.value;
  socket.message({ type: "state", hostId: "host", users: voted, revealed: false, votes: { host: "89" } });
  assert.strictEqual(app.roomState.value, privateState);
  assert.deepEqual(app.revealedVotes.value, []);
  assert.match(app.error.value, /unexpected/i);
  stop();
});

test("reveal, refusal, and reset updates remain observable without optimistic state changes", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  const voted = [{ id: "host", name: "Captain", hasVoted: true }];
  welcome(socket, "host", voted);
  const changes = [];
  const stop = watch([app.roomState, app.error], ([state, error]) => {
    changes.push({ revealed: state.revealed, votes: state.votes, error });
  }, { flush: "sync" });

  app.revealVotes();
  assert.deepEqual(changes, []);
  socket.message({ type: "state", hostId: "host", users: voted, revealed: true, votes: { host: "5" } });
  assert.deepEqual(app.revealedVotes.value.map(({ value }) => value), ["5"]);
  app.clearVotes();
  socket.message({ type: "error", message: "Only the host can reset votes" });
  assert.equal(app.roomState.value.revealed, true);
  assert.deepEqual(app.revealedVotes.value.map(({ value }) => value), ["5"]);

  socket.message({
    type: "state", hostId: "host", users: [{ ...voted[0], hasVoted: false }],
    revealed: false, votes: null
  });
  assert.deepEqual(changes, [
    { revealed: true, votes: { host: "5" }, error: "" },
    { revealed: true, votes: { host: "5" }, error: "Only the host can reset votes" },
    { revealed: false, votes: null, error: "Only the host can reset votes" }
  ]);
  assert.equal(app.participants.value[0].hasVoted, false);
  assert.deepEqual(app.revealedVotes.value, []);
  stop();
});

test("invalid and duplicate room references do not connect", () => {
  for (const query of ["?room=ab", "?room=Room-ABCD", "?room=abcd--efgh",
    "?room=", `?room=${"a".repeat(129)}`, "?room=abcd&room=efgh"]) {
    const { app, sockets } = openApp(query);
    assert.equal(sockets.length, 0);
    assert.equal(app.roomId.value, "");
    assert.match(app.error.value, /not valid/);
  }
});

test("generated links preserve the static site path and connect with a generated pirate name", () => {
  const { app, sockets } = openApp();
  app.createRoom();
  assert.match(app.roomId.value, /^[a-z0-9]{32}$/);
  assert.equal(new URL(app.roomLink.value).pathname, "/poker/index.html");
  assert.equal(sockets[0].url.searchParams.get("room"), app.roomId.value);
  const name = sockets[0].url.searchParams.get("name");
  assert.ok(name.length >= 1 && name.length <= 32);
  assert.match(name, /^[A-Za-z]+ [A-Za-z]+$/);
  assert.equal(sockets[0].url.searchParams.has("deck"), false);
});

test("pirate names fit backend bounds and avatars stay stable for a participant ID", () => {
  const randomValues = [0, 0, 0.99, 0.99];
  const names = [
    createPirateName(() => randomValues.shift()),
    createPirateName(() => randomValues.shift())
  ];
  assert.notEqual(names[0], names[1]);
  for (const name of names) {
    assert.ok(name.length >= 1 && name.length <= 32);
    assert.match(name, /^[A-Za-z]+ [A-Za-z]+$/);
  }

  const avatar = pirateAvatarFor("participant-123");
  assert.deepEqual(pirateAvatarFor("participant-123"), avatar);
  assert.ok(avatar.symbol.length > 0);
  assert.ok(avatar.label.length > 0);
});

test("snapshots replace the roster, keep duplicate names distinct, and update host identity", () => {
  const { app, sockets } = openApp("?room=abcd-efgh");
  const users = [{ id: "u1", name: "<b>Sam</b>", hasVoted: false },
    { id: "u2", name: "<b>Sam</b>", hasVoted: false }];
  welcome(sockets[0], "u1", users);
  assert.equal(app.participants.value.length, 2);
  assert.equal(app.participants.value[1].id, "u2");
  assert.equal(app.participants.value[0].name, "<b>Sam</b>");
  assert.match(app.statusText.value, /host/);
  sockets[0].message({ type: "state", hostId: "u2", users: [users[1]], revealed: false, votes: null });
  assert.equal(app.participants.value.length, 1);
  assert.doesNotMatch(app.statusText.value, /host/);
  sockets[0].message({ type: "error", message: "<b>Server error</b>" });
  assert.equal(app.error.value, "<b>Server error</b>");
});

test("Fibonacci cards send string votes and only select them after server confirmation", () => {
  assert.deepEqual(FIBONACCI_CARDS, ["0", "1", "2", "3", "5", "8", "13", "21", "34", "55", "89"]);
  assert.deepEqual(VOTING_CARDS.slice(-2), [
    { value: "?", label: "Question mark", kind: "special" },
    { value: "☕", label: "Coffee break", kind: "coffee" }
  ]);
  const { app, sockets } = openApp("?room=abcd");
  const users = [{ id: "u1", name: "Captain", hasVoted: false },
    { id: "u2", name: "Matey", hasVoted: false }];
  welcome(sockets[0], "u1", users);
  assert.equal(app.canVote.value, true);

  app.vote("8");
  assert.deepEqual(sockets[0].sent, [{ type: "vote", value: "8" }]);
  assert.equal(app.selectedCard.value, null);
  assert.equal(app.pendingCard.value, "8");
  assert.equal(app.canVote.value, false);

  sockets[0].message({ type: "state", hostId: "u1", revealed: false, votes: null, users });
  assert.equal(app.pendingCard.value, "8");
  assert.equal(app.selectedCard.value, null);
  sockets[0].message({
    type: "state", hostId: "u1", revealed: false, votes: null,
    users: [{ ...users[0], hasVoted: true }, users[1]]
  });
  assert.equal(app.pendingCard.value, null);
  assert.equal(app.selectedCard.value, "8");
  assert.equal(app.canVote.value, true);

  app.vote("13");
  assert.deepEqual(sockets[0].sent.at(-1), { type: "vote", value: "13" });
  assert.equal(app.pendingCard.value, "13");
  assert.equal(app.selectedCard.value, "8");
  sockets[0].message({
    type: "state", hostId: "u1", revealed: false, votes: null,
    users: [{ ...users[0], hasVoted: true }, users[1]]
  });
  assert.equal(app.pendingCard.value, null);
  assert.equal(app.selectedCard.value, "13");
});

test("question mark and coffee-break cards send string votes and select after confirmation", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  const users = [{ id: "u1", name: "Captain", hasVoted: false },
    { id: "u2", name: "Matey", hasVoted: false }];
  welcome(socket, "u1", users);

  app.vote("?");
  assert.deepEqual(socket.sent, [{ type: "vote", value: "?" }]);
  assert.equal(app.selectedCard.value, null);
  socket.message({
    type: "state", hostId: "u1", revealed: false, votes: null,
    users: [{ ...users[0], hasVoted: true }, users[1]]
  });
  assert.equal(app.selectedCard.value, "?");
  assert.equal(app.roomState.value.votes, null);

  socket.message({ type: "state", hostId: "u1", revealed: false, votes: null, users });
  assert.equal(app.selectedCard.value, null);
  app.vote("☕");
  assert.deepEqual(socket.sent.at(-1), { type: "vote", value: "☕" });
  socket.message({
    type: "state", hostId: "u1", revealed: false, votes: null,
    users: [{ ...users[0], hasVoted: true }, users[1]]
  });
  assert.equal(app.selectedCard.value, "☕");
  assert.equal(app.roomState.value.votes, null);

  const sentCount = socket.sent.length;
  app.vote("coffee");
  assert.equal(socket.sent.length, sentCount);
});

test("only a connected host can request an unrevealed round without changing state optimistically", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  const users = [{ id: "host", name: "Captain", hasVoted: true }];
  assert.equal(app.canReveal.value, false);
  app.revealVotes();
  assert.deepEqual(socket.sent, []);

  welcome(socket, "host", users);
  const state = app.roomState.value;
  assert.equal(app.canReveal.value, true);
  app.revealVotes();
  assert.deepEqual(socket.sent, [{ type: "reveal" }]);
  assert.strictEqual(app.roomState.value, state);
  assert.equal(app.roomState.value.revealed, false);
  assert.equal(app.roomState.value.votes, null);
  assert.deepEqual(app.revealedVotes.value, []);

  socket.message({ type: "state", hostId: "host", users, revealed: true, votes: { host: "5" } });
  assert.equal(app.canReveal.value, false);
  app.revealVotes();
  assert.equal(socket.sent.length, 1);
  socket.emit("close", { code: 1006, reason: "" });
  assert.equal(app.canReveal.value, false);
});

test("a participant cannot send reveal, including after host ownership changes", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  const users = [{ id: "u1", name: "Sam", hasVoted: false },
    { id: "u2", name: "Sam", hasVoted: false }];
  welcome(socket, "u1", users, "u2");
  assert.equal(app.canReveal.value, false);
  app.revealVotes();
  assert.deepEqual(socket.sent, []);

  socket.message({ type: "state", hostId: "u1", users, revealed: false, votes: null });
  assert.equal(app.canReveal.value, true);
  socket.message({ type: "state", hostId: "u2", users, revealed: false, votes: null });
  assert.equal(app.canReveal.value, false);
  app.revealVotes();
  assert.deepEqual(socket.sent, []);
});

test("revealed votes use participant IDs and sort numbers before non-numeric cards", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  const users = [{ id: "u1", name: "Sam", hasVoted: true },
    { id: "u2", name: "Sam", hasVoted: true },
    { id: "u3", name: "Lee", hasVoted: true },
    { id: "u4", name: "Pat", hasVoted: true },
    { id: "u5", name: "No vote", hasVoted: false },
    { id: "u6", name: "Flo", hasVoted: true },
    { id: "u7", name: "One", hasVoted: true }];
  welcome(socket, "u1", users);
  assert.deepEqual(app.revealedVotes.value, []);
  socket.message({
    type: "state", hostId: "u1", users, revealed: true,
    votes: { u1: "10", u2: "2", u3: "?", u4: "☕", departed: "1", u6: "0.5", u7: "1" }
  });
  assert.deepEqual(app.revealedVotes.value.map(({ participantId, participantName, value }) =>
    ({ participantId, participantName, value })), [
    { participantId: "u6", participantName: "Flo", value: "0.5" },
    { participantId: "u7", participantName: "One", value: "1" },
    { participantId: "u2", participantName: "Sam", value: "2" },
    { participantId: "u1", participantName: "Sam", value: "10" },
    { participantId: "u3", participantName: "Lee", value: "?" },
    { participantId: "u4", participantName: "Pat", value: "☕" }
  ]);
  assert.deepEqual(app.revealedVotes.value[0].participantAvatar, pirateAvatarFor("u6"));
});

test("revealing a round with no votes yields an empty result", () => {
  const { app, sockets } = openApp("?room=abcd");
  const users = [{ id: "host", name: "Captain", hasVoted: false }];
  welcome(sockets[0], "host", users);
  sockets[0].message({ type: "state", hostId: "host", users, revealed: true, votes: {} });
  assert.equal(app.roomState.value.revealed, true);
  assert.deepEqual(app.revealedVotes.value, []);
});

test("a server refusal of a reveal request is visible and leaves state unchanged", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  welcome(socket, "host", [{ id: "host", name: "Captain", hasVoted: true }]);
  const state = app.roomState.value;
  app.revealVotes();
  socket.message({ type: "error", message: "Only the host can reveal votes" });
  assert.equal(app.error.value, "Only the host can reveal votes");
  assert.strictEqual(app.roomState.value, state);
  assert.equal(app.roomState.value.revealed, false);
});

test("revealed votes lock cards until reset, and server or connection failures are visible", () => {
  const { app, sockets } = openApp("?room=abcd");
  welcome(sockets[0], "u1", [{ id: "u1", name: "Captain", hasVoted: false }]);
  app.vote("13");
  sockets[0].message({ type: "error", message: "Only the host can reveal votes" });
  assert.equal(app.error.value, "Only the host can reveal votes");
  assert.equal(app.pendingCard.value, null);
  assert.equal(app.selectedCard.value, null);

  app.vote("13");
  sockets[0].message({
    type: "state", hostId: "u1", revealed: false, votes: null,
    users: [{ id: "u1", name: "Captain", hasVoted: true }]
  });
  assert.equal(app.selectedCard.value, "13");
  sockets[0].message({
    type: "state", hostId: "u1", revealed: true, votes: { u1: "13" },
    users: [{ id: "u1", name: "Captain", hasVoted: true }]
  });
  assert.equal(app.canVote.value, false);
  const sentBeforeLock = sockets[0].sent.length;
  app.vote("21");
  assert.equal(sockets[0].sent.length, sentBeforeLock);

  sockets[0].message({
    type: "state", hostId: "u1", revealed: false, votes: null,
    users: [{ id: "u1", name: "Captain", hasVoted: false }]
  });
  assert.equal(app.selectedCard.value, null);
  assert.equal(app.canVote.value, true);

  app.vote("21");
  sockets[0].emit("error", {});
  assert.match(app.error.value, /vote could not be recorded/i);
  assert.equal(app.pendingCard.value, null);
});

test("only the host can clear revealed votes, and refusals stay visible", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  const voted = [{ id: "host", name: "Captain", hasVoted: true },
    { id: "u2", name: "Matey", hasVoted: true }];
  welcome(socket, "host", voted);
  app.vote("5");
  socket.message({ type: "state", hostId: "host", users: voted, revealed: false, votes: null });
  assert.equal(app.canClearVotes.value, false);
  app.clearVotes();
  assert.deepEqual(socket.sent.at(-1), { type: "vote", value: "5" });

  socket.message({
    type: "state", hostId: "host", users: voted, revealed: true,
    votes: { host: "5", u2: "8" }
  });
  assert.equal(app.canClearVotes.value, true);
  app.clearVotes();
  assert.deepEqual(socket.sent.at(-1), { type: "reset" });
  assert.equal(app.roomState.value.revealed, true);

  const cleared = voted.map((user) => ({ ...user, hasVoted: false }));
  socket.message({ type: "state", hostId: "host", users: cleared, revealed: false, votes: null });
  assert.equal(app.selectedCard.value, null);
  assert.equal(app.canVote.value, true);
  assert.equal(app.canClearVotes.value, false);
  socket.message({ type: "error", message: "Votes are already reset" });
  assert.equal(app.error.value, "Votes are already reset");

  socket.message({
    type: "state", hostId: "u2", users: voted, revealed: true,
    votes: { host: "5", u2: "8" }
  });
  assert.equal(app.canClearVotes.value, false);
  const sentCount = socket.sent.length;
  app.clearVotes();
  assert.equal(socket.sent.length, sentCount);
});

test("an unconfirmed vote times out with a visible failure and closes the stalled socket", () => {
  const { app, sockets, timers } = openApp("?room=abcd");
  const users = [{ id: "u1", name: "Captain", hasVoted: false }];
  welcome(sockets[0], "u1", users);
  app.vote("8");
  const voteTimeout = [...timers.values()].find((timer) => timer.delay === VOTE_CONFIRMATION_TIMEOUT_MS);
  assert.ok(voteTimeout);
  voteTimeout.callback();
  assert.equal(sockets[0].closed, true);
  assert.equal(app.pendingCard.value, null);
  assert.equal(app.connectionStatus.value, "disconnected");
  assert.match(app.error.value, /vote could not be recorded/i);

  const confirmed = openApp("?room=abcd");
  welcome(confirmed.sockets[0], "u1", users);
  confirmed.app.vote("8");
  confirmed.sockets[0].message({
    type: "state", hostId: "u1", revealed: false, votes: null,
    users: [{ ...users[0], hasVoted: true }]
  });
  assert.equal([...confirmed.timers.values()].some((timer) =>
    timer.delay === VOTE_CONFIRMATION_TIMEOUT_MS), false);
  assert.equal(confirmed.sockets[0].closed, undefined);
});

test("a vote overtaken by the reveal keeps the earlier selection", () => {
  const { app, sockets } = openApp("?room=abcd");
  const voted = [{ id: "u1", name: "Captain", hasVoted: true }];
  welcome(sockets[0], "u1", [{ ...voted[0], hasVoted: false }]);
  app.vote("5");
  sockets[0].message({ type: "state", hostId: "u1", users: voted, revealed: false, votes: null });
  app.vote("13");
  sockets[0].message({ type: "state", hostId: "u1", users: voted, revealed: true, votes: { u1: "5" } });
  assert.equal(app.pendingCard.value, null);
  assert.equal(app.selectedCard.value, "5");
  sockets[0].message({ type: "error", message: "Voting is locked until reset" });
  assert.equal(app.error.value, "Voting is locked until reset");

  sockets[0].message({ type: "state", hostId: "u1", users: [{ ...voted[0], hasVoted: false }], revealed: false, votes: null });
  app.vote("8");
  sockets[0].message({ type: "state", hostId: "u1", users: voted, revealed: false, votes: null });
  app.vote("13");
  sockets[0].message({ type: "state", hostId: "u1", users: voted, revealed: false, votes: null });
  assert.equal(app.selectedCard.value, "13");
  sockets[0].message({ type: "state", hostId: "u1", users: voted, revealed: true, votes: { u1: "8" } });
  assert.equal(app.selectedCard.value, "8");
});

test("agreed values are offered only when the backend supports them and only to the host after reveal", () => {
  const { app, sockets } = openApp("?room=abcd");
  const socket = sockets[0];
  const users = [{ id: "host", name: "Captain", hasVoted: true },
    { id: "u2", name: "Matey", hasVoted: true }];
  welcome(socket, "host", users);
  socket.message({ type: "state", hostId: "host", users, revealed: true, votes: { host: "5", u2: "8" } });
  assert.equal(app.supportsAgreedValues.value, false);
  assert.equal(app.canAgree.value, false);
  app.agreeValue("8");
  assert.deepEqual(socket.sent, []);

  const extended = { type: "state", hostId: "host", users, items: ["3"], agreedValue: null };
  socket.message({ ...extended, revealed: false, votes: null });
  assert.equal(app.supportsAgreedValues.value, true);
  assert.equal(app.currentItemNumber.value, 2);
  assert.equal(app.canAgree.value, false);
  app.agreeValue("8");
  assert.deepEqual(socket.sent, []);

  socket.message({ ...extended, revealed: true, votes: { host: "5", u2: "8" } });
  assert.equal(app.canAgree.value, true);
  app.agreeValue("?");
  assert.deepEqual(socket.sent, []);
  app.agreeValue("8");
  assert.deepEqual(socket.sent, [{ type: "agree", value: "8" }]);
  assert.equal(app.agreedValue.value, null);

  socket.message({ ...extended, revealed: true, votes: { host: "5", u2: "8" }, agreedValue: "8" });
  assert.equal(app.agreedValue.value, "8");
  socket.message({ ...extended, revealed: false, votes: null, items: ["3", "8"], agreedValue: null });
  assert.deepEqual(app.sessionItems.value, ["3", "8"]);
  assert.equal(app.currentItemNumber.value, 3);

  socket.message({ ...extended, hostId: "u2", revealed: true, votes: { host: "5", u2: "8" } });
  assert.equal(app.canAgree.value, false);
  const sentCount = socket.sent.length;
  app.agreeValue("5");
  assert.equal(socket.sent.length, sentCount);
  socket.message({ type: "error", message: "Only the host can set the agreed value" });
  assert.equal(app.error.value, "Only the host can set the agreed value");
});

test("malformed agreed-value fields are rejected instead of replacing the room state", () => {
  const { app, sockets } = openApp("?room=abcd");
  const users = [{ id: "host", name: "Captain", hasVoted: false }];
  welcome(sockets[0], "host", users);
  const state = app.roomState.value;
  for (const bad of [{ items: [8] }, { items: "8" }, { items: [], agreedValue: 8 }]) {
    sockets[0].message({ type: "state", hostId: "host", users, revealed: false, votes: null, ...bad });
    assert.strictEqual(app.roomState.value, state);
    assert.match(app.error.value, /unexpected/);
  }
});

test("rejoining clears the session and ignores events from old sockets", () => {
  const { app, sockets } = openApp("?room=abcd");
  const firstName = sockets[0].url.searchParams.get("name");
  assert.ok(firstName.length >= 1 && firstName.length <= 32);
  welcome(sockets[0], "u1", [{ id: "u1", name: firstName, hasVoted: true }]);
  app.rejoinRoom();
  assert.equal(sockets[0].closed, true);
  assert.equal(app.userId.value, null);
  assert.equal(app.roomState.value, null);
  const rejoinName = sockets[1].url.searchParams.get("name");
  assert.ok(rejoinName.length >= 1 && rejoinName.length <= 32);
  assert.match(rejoinName, /^[A-Za-z]+ [A-Za-z]+$/);
  welcome(sockets[1], "u2", [{ id: "u2", name: rejoinName, hasVoted: false }], "other-host");
  welcome(sockets[0], "u1", [{ id: "u1", name: "Old session", hasVoted: true }]);
  assert.equal(app.userId.value, "u2");
  assert.equal(app.participants.value[0].hasVoted, false);
  assert.doesNotMatch(app.statusText.value, /host/);
});

test("initial and lost connections show errors and timeout closes the socket", () => {
  const initial = openApp("?room=abcd");
  initial.sockets[0].emit("error", {});
  assert.match(initial.app.error.value, /could not be made/);
  assert.match(initial.app.error.value, /may be full/);
  const joined = openApp("?room=abcd");
  welcome(joined.sockets[0], "u1", [{ id: "u1", name: "Crew member", hasVoted: false }]);
  joined.sockets[0].emit("close", { code: 1006, reason: "" });
  assert.match(joined.app.error.value, /was lost/);
  assert.equal(joined.app.participants.value.length, 0);
  const timeout = openApp("?room=abcd");
  [...timeout.timers.values()].find((timer) => timer.delay === 60000).callback();
  assert.equal(timeout.sockets[0].closed, true);
  assert.match(timeout.app.error.value, /could not be made/);
});

test("shutdown retries wait three seconds and leaving cancels them", () => {
  const { app, sockets, timers, location } = openApp("?room=abcd");
  sockets[0].emit("close", { code: 1001, reason: "server_shutdown" });
  assert.equal(sockets.length, 1);
  assert.match(app.error.value, /previous session will not be restored/);
  [...timers.values()].find((timer) => timer.delay === 3000).callback();
  assert.equal(sockets.length, 2);
  sockets[1].emit("close", { code: 1001, reason: "server_shutdown" });
  app.leaveRoom();
  assert.equal(timers.size, 0);
  assert.equal(new URL(location.href).searchParams.has("room"), false);
  assert.equal(app.roomId.value, "");
});

test("a pending vote failure remains visible through a server restart and reconnect", () => {
  const { app, sockets, timers } = openApp("?room=abcd");
  welcome(sockets[0], "u1", [{
    id: "u1", name: sockets[0].url.searchParams.get("name"), hasVoted: false
  }]);
  app.vote("8");
  sockets[0].emit("close", { code: 1001, reason: "server_shutdown" });
  assert.match(app.error.value, /vote could not be recorded/i);

  [...timers.values()].find((timer) => timer.delay === 3000).callback();
  const reconnectName = sockets[1].url.searchParams.get("name");
  assert.ok(reconnectName.length >= 1 && reconnectName.length <= 32);
  welcome(sockets[1], "u2", [{ id: "u2", name: reconnectName, hasVoted: false }]);
  assert.match(app.error.value, /vote could not be recorded/i);
});

test("unexpected server messages and blocked clipboard have visible errors", async () => {
  const { app, sockets, input } = openApp("?room=abcd");
  sockets[0].emit("message", { data: "not json" });
  assert.match(app.error.value, /unreadable/);
  sockets[0].message(null);
  assert.match(app.error.value, /unexpected/);
  await app.copyLink();
  assert.match(app.copyStatus.value, /copy it manually/);
  assert.equal(input.selected, true);
});

test("disposing the component closes its socket, cancels retries, and removes page listeners", () => {
  const { app, sockets, timers, events } = openApp("?room=abcd");
  app.dispose();
  assert.equal(sockets[0].closed, true);
  assert.equal(timers.size, 0);
  assert.equal(events.size, 0);
  assert.equal(app.roomState.value, null);
});
