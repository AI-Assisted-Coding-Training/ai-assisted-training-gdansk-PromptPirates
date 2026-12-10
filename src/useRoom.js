import { ref, shallowRef, computed } from "vue";
import { FIBONACCI_CARDS, VOTING_CARDS } from "./fibonacciDeck.js";

export const VOTE_CONFIRMATION_TIMEOUT_MS = 10000;

const LIVE_BACKEND_URL = "wss://planning-poker-backend-ymq7.onrender.com/ws";
// Local development can target a mock backend; production builds always use the live one.
const backendUrl = (import.meta.env?.DEV && import.meta.env.VITE_BACKEND_URL) || LIVE_BACKEND_URL;

export function useRoom() {
  const roomPattern = /^[a-z0-9]{4,32}(-[a-z0-9]{4,32})*$/;
  const roomId = ref("");
  const displayName = ref("Crew member");
  const roomLink = ref("");
  const userId = ref(null);
  const roomState = shallowRef(null);
  const selectedCard = ref(null);
  const pendingCard = ref(null);
  const connectionStatus = ref("disconnected");
  const error = ref("");
  const copyStatus = ref("");
  let socket = null;
  let connectionTimer = null;
  let reconnectTimer = null;
  let voteTimer = null;

  const participants = computed(() => roomState.value?.users ?? []);
  const currentParticipant = computed(() =>
    participants.value.find((participant) => participant.id === userId.value) ?? null
  );
  const canVote = computed(() =>
    connectionStatus.value === "connected" &&
    roomState.value !== null &&
    currentParticipant.value !== null &&
    !roomState.value.revealed &&
    pendingCard.value === null
  );
  const isHost = computed(() =>
    Boolean(userId.value && roomState.value?.hostId === userId.value));
  const canReveal = computed(() =>
    connectionStatus.value === "connected" && isHost.value &&
    roomState.value?.revealed === false);
  const canClearVotes = computed(() =>
    connectionStatus.value === "connected" && isHost.value &&
    roomState.value?.revealed === true);
  // The agreed-values extension is detected from the state, so the live backend hides these controls.
  const supportsAgreedValues = computed(() => Array.isArray(roomState.value?.items));
  const sessionItems = computed(() => roomState.value?.items ?? []);
  const currentItemNumber = computed(() => sessionItems.value.length + 1);
  const agreedValue = computed(() => roomState.value?.agreedValue ?? null);
  const canAgree = computed(() => canClearVotes.value && supportsAgreedValues.value);
  const numericValue = (value) => {
    const normalized = value.trim();
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return null;
    const number = Number(normalized);
    return Number.isFinite(number) ? number : null;
  };
  const revealedVotes = computed(() => {
    const state = roomState.value;
    if (!state?.revealed || !state.votes || typeof state.votes !== "object") {
      return [];
    }

    return state.users.flatMap((participant, index) =>
      Object.hasOwn(state.votes, participant.id)
        ? [{
            participantId: participant.id,
            participantName: participant.name,
            value: state.votes[participant.id],
            index
          }]
        : []
    ).sort((left, right) => {
      const leftNumber = numericValue(left.value);
      const rightNumber = numericValue(right.value);
      if (leftNumber !== null && rightNumber !== null) {
        return leftNumber - rightNumber || left.index - right.index;
      }
      if (leftNumber !== null) return -1;
      if (rightNumber !== null) return 1;
      return left.index - right.index;
    });
  });
  const statusText = computed(() => {
    if (connectionStatus.value === "connecting") {
      return "Connecting to the room. The server may take a little while to wake up.";
    }
    if (connectionStatus.value !== "connected") return "Disconnected.";
    return userId.value === roomState.value.hostId
      ? "Connected. You are the room host."
      : "Connected to the room.";
  });

  function clearSession() {
    clearTimeout(connectionTimer);
    clearTimeout(reconnectTimer);
    clearTimeout(voteTimer);
    const previousSocket = socket;
    socket = null;
    if (previousSocket) previousSocket.close();
    userId.value = null;
    roomState.value = null;
    selectedCard.value = null;
    pendingCard.value = null;
    copyStatus.value = "";
    connectionStatus.value = "disconnected";
  }

  function normalizedName() {
    const name = displayName.value.trim();
    if (name.length < 1 || name.length > 32) {
      error.value = "Enter a display name of 1 to 32 characters, excluding surrounding spaces.";
      return null;
    }
    displayName.value = name;
    return name;
  }

  function connectionFailed(hadSession) {
    const voteWasPending = pendingCard.value !== null;
    clearTimeout(connectionTimer);
    clearTimeout(voteTimer);
    const failedSocket = socket;
    socket = null;
    if (failedSocket && failedSocket.readyState !== WebSocket.CLOSING &&
      failedSocket.readyState !== WebSocket.CLOSED) {
      failedSocket.close();
    }
    userId.value = null;
    roomState.value = null;
    selectedCard.value = null;
    pendingCard.value = null;
    copyStatus.value = "";
    connectionStatus.value = "disconnected";
    error.value = voteWasPending
      ? "Your vote could not be recorded because the room connection was lost. Rejoin to try again."
      : hadSession
        ? "The connection to the room was lost. Rejoin to enter as a new participant."
        : "The connection to the room could not be made. The room may be full, or the network or server may be unavailable. Try rejoining.";
  }

  function connect(name, preserveError = false) {
    clearSession();
    if (!preserveError) error.value = "";
    connectionStatus.value = "connecting";
    const url = new URL(backendUrl);
    url.searchParams.set("room", roomId.value);
    url.searchParams.set("name", name);
    const currentSocket = new WebSocket(url);
    socket = currentSocket;
    let receivedState = false;

    connectionTimer = setTimeout(() => {
      if (socket !== currentSocket) return;
      socket = null;
      currentSocket.close();
      connectionFailed(receivedState);
    }, 60000);

    currentSocket.addEventListener("message", (event) => {
      if (socket !== currentSocket) return;
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        error.value = "The server sent an unreadable message. Rejoin if the room does not update.";
        return;
      }
      if (message?.type === "welcome" && typeof message.userId === "string") {
        userId.value = message.userId;
      } else if (message?.type === "state" && userId.value &&
        typeof message.hostId === "string" && Array.isArray(message.users) &&
        message.users.every((user) => user && typeof user.id === "string" &&
          typeof user.name === "string" && typeof user.hasVoted === "boolean") &&
        typeof message.revealed === "boolean" &&
        (message.revealed
          ? message.votes !== null && typeof message.votes === "object" &&
            !Array.isArray(message.votes) &&
            Object.values(message.votes).every((vote) => typeof vote === "string")
          : message.votes === null) &&
        (message.items === undefined ||
          (Array.isArray(message.items) && message.items.every((item) => typeof item === "string"))) &&
        (message.agreedValue === undefined || message.agreedValue === null ||
          typeof message.agreedValue === "string")) {
        roomState.value = message;
        const participant = message.users.find((user) => user.id === userId.value);
        if (pendingCard.value !== null && message.revealed) {
          // The reveal was processed first, so the server rejects the pending vote.
          clearTimeout(voteTimer);
          pendingCard.value = null;
        } else if (participant?.hasVoted && pendingCard.value !== null) {
          clearTimeout(voteTimer);
          selectedCard.value = pendingCard.value;
          pendingCard.value = null;
        } else if (!participant?.hasVoted && pendingCard.value === null) {
          selectedCard.value = null;
        }
        if (message.revealed && typeof message.votes[userId.value] === "string") {
          selectedCard.value = message.votes[userId.value];
        }
        receivedState = true;
        clearTimeout(connectionTimer);
        connectionStatus.value = "connected";
      } else if (message?.type === "error" && typeof message.message === "string") {
        clearTimeout(voteTimer);
        pendingCard.value = null;
        error.value = message.message;
      } else {
        error.value = "The server sent an unexpected room message. Rejoin if the room does not update.";
      }
    });

    currentSocket.addEventListener("error", () => {
      if (socket === currentSocket) connectionFailed(receivedState);
    });

    currentSocket.addEventListener("close", (event) => {
      if (socket !== currentSocket) return;
      socket = null;
      const voteWasPending = pendingCard.value !== null;
      connectionFailed(receivedState);
      if (event.code === 1001 && event.reason === "server_shutdown") {
        error.value = voteWasPending
          ? "Your vote could not be recorded because the server is restarting. Rejoining shortly as a new participant; your previous session will not be restored."
          : "The server is restarting. Rejoining shortly as a new participant; your previous session will not be restored.";
        reconnectTimer = setTimeout(() => connect(name, voteWasPending), 3000);
      }
    });
  }

  function openAddress(name = "Crew member") {
    clearSession();
    error.value = "";
    roomId.value = "";
    const url = new URL(location.href);
    const references = url.searchParams.getAll("room");
    if (references.length === 0) return;
    if (references.length !== 1 || references[0].length > 128 ||
      !roomPattern.test(references[0])) {
      error.value = "This room link is not valid. Check the link with your teammate, or start a new room.";
      return;
    }
    roomId.value = references[0];
    url.hash = "";
    roomLink.value = url.href;
    displayName.value = name;
    connect(name);
  }

  function createRoom() {
    const name = normalizedName();
    if (!name) return;
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const reference = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    const url = new URL(location.href);
    url.searchParams.set("room", reference);
    url.hash = "";
    history.pushState(null, "", url);
    openAddress(name);
  }

  function rejoinRoom() {
    const name = normalizedName();
    if (name) connect(name);
  }

  function vote(value) {
    if (typeof value !== "string" ||
      !VOTING_CARDS.some((card) => card.value === value) ||
      !canVote.value) {
      return;
    }
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      error.value = "Your vote could not be recorded. Rejoin the room and try again.";
      return;
    }

    error.value = "";
    pendingCard.value = value;
    try {
      socket.send(JSON.stringify({ type: "vote", value }));
    } catch {
      pendingCard.value = null;
      error.value = "Your vote could not be recorded. Check your connection and rejoin.";
      return;
    }
    const votingSocket = socket;
    clearTimeout(voteTimer);
    voteTimer = setTimeout(() => {
      if (socket !== votingSocket || pendingCard.value === null) return;
      connectionFailed(true);
    }, VOTE_CONFIRMATION_TIMEOUT_MS);
  }

  function revealVotes() {
    if (!canReveal.value) return;
    error.value = "";
    try {
      socket.send(JSON.stringify({ type: "reveal" }));
    } catch {
      error.value = "Could not send the reveal request. Rejoin the room and try again.";
    }
  }

  function clearVotes() {
    if (!canClearVotes.value) return;
    error.value = "";
    try {
      socket.send(JSON.stringify({ type: "reset" }));
    } catch {
      error.value = "Could not send the request to clear the votes. Rejoin the room and try again.";
    }
  }

  function agreeValue(value) {
    if (!canAgree.value || !FIBONACCI_CARDS.includes(value)) return;
    error.value = "";
    try {
      socket.send(JSON.stringify({ type: "agree", value }));
    } catch {
      error.value = "Could not send the agreed value. Rejoin the room and try again.";
    }
  }

  function leaveRoom() {
    const url = new URL(location.href);
    url.searchParams.delete("room");
    url.hash = "";
    history.pushState(null, "", url);
    openAddress();
  }

  async function copyLink() {
    copyStatus.value = "";
    try {
      await navigator.clipboard.writeText(roomLink.value);
      copyStatus.value = "Room link copied.";
    } catch {
      copyStatus.value = "Could not copy the link. Select the room link above and copy it manually.";
      const input = document.getElementById("room-link");
      if (input) {
        input.focus();
        input.select();
      }
    }
  }

  const onPopstate = () => openAddress();
  const onPageshow = (event) => {
    if (event.persisted) openAddress();
  };

  function dispose() {
    clearSession();
    window.removeEventListener("popstate", onPopstate);
    window.removeEventListener("pagehide", clearSession);
    window.removeEventListener("pageshow", onPageshow);
  }

  window.addEventListener("popstate", onPopstate);
  window.addEventListener("pagehide", clearSession);
  window.addEventListener("pageshow", onPageshow);
  openAddress();

  return {
    roomId, displayName, roomLink, userId, roomState, connectionStatus,
    error, copyStatus, participants, currentParticipant, canVote,
    canReveal, canClearVotes, revealedVotes, selectedCard, pendingCard, statusText,
    supportsAgreedValues, sessionItems, currentItemNumber, agreedValue, canAgree,
    createRoom, rejoinRoom, revealVotes, clearVotes, agreeValue, leaveRoom, copyLink, vote, dispose
  };
}
