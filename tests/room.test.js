import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { useRoom } from "../src/useRoom.js";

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
      this.listeners = new Map();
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
    close() {
      this.closed = true;
    }
  }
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

test("invalid and duplicate room references do not connect", () => {
  for (const query of ["?room=ab", "?room=Room-ABCD", "?room=abcd--efgh",
    "?room=", `?room=${"a".repeat(129)}`, "?room=abcd&room=efgh"]) {
    const { app, sockets } = openApp(query);
    assert.equal(sockets.length, 0);
    assert.equal(app.roomId.value, "");
    assert.match(app.error.value, /not valid/);
  }
});

test("generated links preserve the static site path and names are validated and encoded", () => {
  const { app, sockets } = openApp();
  app.displayName.value = "   ";
  app.createRoom();
  assert.equal(sockets.length, 0);
  assert.match(app.error.value, /1 to 32/);
  app.displayName.value = "x".repeat(33);
  app.createRoom();
  assert.equal(sockets.length, 0);
  app.displayName.value = "  Captain & crew  ";
  app.createRoom();
  assert.match(app.roomId.value, /^[a-z0-9]{32}$/);
  assert.equal(new URL(app.roomLink.value).pathname, "/poker/index.html");
  assert.equal(sockets[0].url.searchParams.get("room"), app.roomId.value);
  assert.equal(sockets[0].url.searchParams.get("name"), "Captain & crew");
  assert.equal(sockets[0].url.searchParams.has("deck"), false);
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

test("rejoining clears the session and ignores events from old sockets", () => {
  const { app, sockets } = openApp("?room=abcd");
  welcome(sockets[0], "u1", [{ id: "u1", name: "Crew member", hasVoted: true }]);
  app.rejoinRoom();
  assert.equal(sockets[0].closed, true);
  assert.equal(app.userId.value, null);
  assert.equal(app.roomState.value, null);
  welcome(sockets[1], "u2", [{ id: "u2", name: "Crew member", hasVoted: false }], "other-host");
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
