import { ref, shallowRef, computed } from "vue";

export function useRoom() {
  const backendUrl = "wss://planning-poker-backend-ymq7.onrender.com/ws";
  const roomPattern = /^[a-z0-9]{4,32}(-[a-z0-9]{4,32})*$/;
  const roomId = ref("");
  const displayName = ref("Crew member");
  const roomLink = ref("");
  const userId = ref(null);
  const roomState = shallowRef(null);
  const connectionStatus = ref("disconnected");
  const error = ref("");
  const copyStatus = ref("");
  let socket = null;
  let connectionTimer = null;
  let reconnectTimer = null;

  const participants = computed(() => roomState.value?.users ?? []);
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
    const previousSocket = socket;
    socket = null;
    if (previousSocket) previousSocket.close();
    userId.value = null;
    roomState.value = null;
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
    clearTimeout(connectionTimer);
    userId.value = null;
    roomState.value = null;
    copyStatus.value = "";
    connectionStatus.value = "disconnected";
    error.value = hadSession
      ? "The connection to the room was lost. Rejoin to enter as a new participant."
      : "The connection to the room could not be made. The room may be full, or the network or server may be unavailable. Try rejoining.";
  }

  function connect(name) {
    clearSession();
    error.value = "";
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
          typeof user.name === "string")) {
        roomState.value = message;
        receivedState = true;
        clearTimeout(connectionTimer);
        connectionStatus.value = "connected";
      } else if (message?.type === "error" && typeof message.message === "string") {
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
      connectionFailed(receivedState);
      if (event.code === 1001 && event.reason === "server_shutdown") {
        error.value = "The server is restarting. Rejoining shortly as a new participant; your previous session will not be restored.";
        reconnectTimer = setTimeout(() => connect(name), 3000);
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
    error, copyStatus, participants, statusText,
    createRoom, rejoinRoom, leaveRoom, copyLink, dispose
  };
}
