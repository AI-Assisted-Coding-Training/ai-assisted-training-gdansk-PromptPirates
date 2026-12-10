<script setup>
import { computed, onUnmounted, ref, watch } from "vue";
import { useRoom } from "./useRoom.js";
import { FIBONACCI_CARDS, VOTING_CARDS } from "./fibonacciDeck.js";
import { pirateAvatarFor } from "./pirateIdentity.js";
import { playRevealEffects } from "./revealSounds.js";
import { getVotePresentation, VOTE_ARTWORK } from "./voteArtwork.js";
import { useRevealAnimation } from "./useRevealAnimation.js";
import captainImage from "./assets/pirate-captain.jpg";
import coffeeCupImage from "./assets/coffee-cup.svg";

const {
  roomId, roomLink, userId, roomState, connectionStatus,
  error, copyStatus, participants, currentParticipant, canVote, canReveal,
  canClearVotes, revealedVotes, selectedCard, pendingCard, statusText,
  supportsAgreedValues, sessionItems, currentItemNumber, agreedValue, canAgree,
  createRoom, rejoinRoom, revealVotes, clearVotes, agreeValue, leaveRoom, copyLink, vote, dispose
} = useRoom();

const roomView = ref("room");
const {
  isActive: revealAnimationActive,
  stop: skipRevealAnimation
} = useRevealAnimation(roomState);
const soundEnabled = ref(true);
const soundError = ref("");
const roomAnnouncement = ref("");
const displayedVotes = computed(() => revealedVotes.value.map((vote) => ({
  ...vote,
  ...getVotePresentation(vote.value)
})));
watch(roomId, () => {
  roomView.value = "room";
});
watch(pendingCard, (pending, previous) => {
  if (previous !== null && pending === null &&
    roomState.value?.revealed !== true && currentParticipant.value?.hasVoted && !error.value) {
    roomAnnouncement.value = roomAnnouncement.value === "Your vote is recorded. Your value remains private until reveal."
      ? "Your vote is confirmed. Your value remains private until reveal."
      : "Your vote is recorded. Your value remains private until reveal.";
  }
});
watch(() => roomState.value?.revealed, (revealed, previous) => {
  if (previous === true && revealed === false) {
    roomAnnouncement.value = "Votes cleared. Participants can vote again.";
  } else if (previous === false && revealed === true) {
    roomAnnouncement.value = "Votes revealed.";
  }
});
watch(() => roomState.value?.revealed, (revealed, previous) => {
  if (revealed !== true || previous === true) return;
  soundError.value = "";
  void playRevealEffects(
    revealedVotes.value.map((vote) => vote.value),
    soundEnabled.value
  ).catch(() => {
    soundError.value = "A reveal sound could not play. Your browser may have blocked audio; the results are still available.";
  });
});

onUnmounted(dispose);
</script>

<style>
    :root {
      color-scheme: light;
      --ink: #102a36;
      --ink-soft: #33505a;
      --sea: #1c5961;
      --foam: #e4eee8;
      --paper: #f5efdf;
      --paper-light: #fcf8ed;
      --gold: #d7a64b;
      --line: rgba(16, 42, 54, .16);
      font-family: "Segoe UI", "Trebuchet MS", sans-serif;
    }

    * {
      box-sizing: border-box;
    }

    body {
      min-width: 320px;
      min-height: 100vh;
      margin: 0;
      color: var(--ink);
      background:
        radial-gradient(ellipse at 82% 10%, rgba(215, 166, 75, .12), transparent 34rem),
        var(--paper);
    }

    a {
      color: inherit;
    }

    .page-shell {
      display: flex;
      min-height: 100vh;
      flex-direction: column;
      overflow: hidden;
    }

    .topbar,
    .footer {
      width: min(100% - 3rem, 1200px);
      margin-inline: auto;
    }

    .topbar {
      display: flex;
      min-height: 88px;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--line);
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: .75rem;
      color: var(--ink);
      font-size: 1rem;
      font-weight: 800;
      letter-spacing: .01em;
      text-decoration: none;
    }

    .brand-mark {
      display: grid;
      width: 40px;
      aspect-ratio: 1;
      place-items: center;
      border: 1px solid rgba(215, 166, 75, .6);
      border-radius: 50%;
      color: var(--paper-light);
      background: var(--ink);
      font-family: Georgia, serif;
      font-size: .82rem;
      letter-spacing: -.08em;
    }

    .topbar-note {
      color: var(--ink-soft);
      font-size: .78rem;
      font-weight: 700;
      letter-spacing: .16em;
      text-transform: uppercase;
    }

    main {
      display: grid;
      width: min(100% - 3rem, 1200px);
      flex: 1;
      grid-template-columns: minmax(0, 1fr) minmax(300px, .82fr);
      align-items: center;
      gap: clamp(2.5rem, 8vw, 7rem);
      margin: 0 auto;
      padding-block: clamp(3rem, 8vh, 6.5rem);
    }

    .hero-copy {
      position: relative;
      z-index: 1;
      max-width: 610px;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: .6rem;
      margin: 0 0 1.5rem;
      color: var(--sea);
      font-size: .77rem;
      font-weight: 800;
      letter-spacing: .17em;
      text-transform: uppercase;
    }

    .eyebrow::before {
      width: 28px;
      height: 2px;
      background: var(--gold);
      content: "";
    }

    h1 {
      max-width: 11ch;
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      font-size: clamp(3.2rem, 7vw, 6.5rem);
      font-weight: 500;
      letter-spacing: -.065em;
      line-height: .98;
    }

    .intro {
      max-width: 39rem;
      margin: 1.7rem 0 0;
      color: var(--ink-soft);
      font-size: clamp(1.05rem, 1.6vw, 1.25rem);
      line-height: 1.7;
    }

    .launch-note {
      display: inline-flex;
      align-items: center;
      gap: .65rem;
      margin-top: 2rem;
      padding: .8rem 1rem;
      border: 1px solid var(--line);
      border-radius: 999px;
      color: var(--ink);
      background: rgba(252, 248, 237, .65);
      font-size: .88rem;
      font-weight: 700;
    }

    .launch-dot {
      width: .55rem;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--gold);
      box-shadow: 0 0 0 4px rgba(215, 166, 75, .18);
    }

    button,
    input {
      font: inherit;
    }

    button {
      min-height: 44px;
      padding: .75rem 1rem;
      border: 1px solid var(--sea);
      border-radius: .5rem;
      color: var(--paper-light);
      background: var(--sea);
      cursor: pointer;
    }

    button:disabled {
      opacity: .65;
      cursor: not-allowed;
    }

    :focus-visible {
      outline: 3px solid var(--ink);
      outline-offset: 3px;
    }

    .room-controls {
      display: grid;
      gap: .75rem;
      margin-top: 1.5rem;
    }

    label {
      font-weight: 700;
    }

    input {
      width: 100%;
      min-width: 0;
      min-height: 44px;
      padding: .75rem;
      border: 1px solid var(--ink-soft);
      border-radius: .5rem;
      color: var(--ink);
      background: var(--paper-light);
    }

    .room-panel {
      grid-column: 1 / -1;
      width: min(100%, 760px);
      justify-self: center;
      overflow-wrap: anywhere;
      padding: clamp(1.25rem, 4vw, 2.5rem);
      border: 1px solid rgba(215, 166, 75, .55);
      background: var(--paper-light);
      box-shadow: 0 24px 70px rgba(16, 42, 54, .12);
    }

    .room-panel h1 {
      max-width: none;
      font-size: clamp(2.5rem, 6vw, 4rem);
    }

    .room-banner {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
    }

    .room-artwork {
      flex: 0 0 min(28%, 120px);
      margin: 0;
      padding: .4rem;
      border: 1px solid rgba(215, 166, 75, .55);
      background: var(--paper);
    }

    .room-artwork img {
      display: block;
      width: 100%;
      height: auto;
    }

    .room-artwork figcaption {
      margin-top: .35rem;
      color: var(--ink-soft);
      font-size: .68rem;
      line-height: 1.4;
    }

    .room-navigation {
      display: flex;
      flex-wrap: wrap;
      gap: .5rem;
      margin: 1.5rem 0;
    }

    .room-navigation button {
      color: var(--sea);
      background: var(--paper-light);
    }

    .room-navigation button[aria-pressed="true"] {
      color: var(--paper-light);
      background: var(--sea);
    }

    .room-navigation button:hover:not(:disabled) {
      box-shadow: inset 0 0 0 2px var(--gold);
    }

    .sound-setting {
      display: flex;
      align-items: center;
      gap: .5rem;
      margin-block: .75rem;
    }

    .sound-setting label {
      display: inline-flex;
      align-items: center;
      gap: .5rem;
    }

    .sound-setting input {
      width: 1.15rem;
      min-width: 1.15rem;
      min-height: 1.15rem;
      margin: 0;
      accent-color: var(--sea);
    }

    .room-placeholder {
      min-height: 10rem;
      padding: 1.5rem;
      border: 1px solid var(--line);
      border-radius: .5rem;
      background: var(--paper);
      line-height: 1.6;
    }

    .crew {
      display: grid;
      gap: .75rem;
      padding: 0;
      list-style: none;
    }

    .crew li {
      padding: 1rem;
      border: 1px solid var(--line);
      border-radius: .5rem;
      background: var(--paper-light);
    }

    .participant-identity,
    .vote-participant {
      display: flex;
      align-items: center;
      gap: .6rem;
    }

    .pirate-avatar {
      display: inline-grid;
      width: 2.5rem;
      height: 2.5rem;
      flex: 0 0 auto;
      place-items: center;
      border: 1px solid var(--line);
      border-radius: 50%;
      background: var(--foam);
      font-size: 1.35rem;
    }

    .voting-panel {
      margin-top: 2rem;
    }

    .fibonacci-deck {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(64px, 1fr));
      gap: .65rem;
      margin-block: 1rem 2rem;
    }

    .fibonacci-card {
      min-height: 84px;
      padding: .5rem .25rem;
      border: 2px solid var(--sea);
      color: var(--ink);
      background: var(--paper-light);
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.5rem;
      font-weight: 700;
      transition: background-color .15s ease, border-color .15s ease, transform .15s ease;
    }

    .fibonacci-card:not(:disabled):not([aria-disabled="true"]):hover {
      transform: translateY(-3px);
    }

    .fibonacci-card[aria-pressed="true"] {
      border: 4px solid var(--gold);
      color: var(--paper-light);
      background: var(--ink);
      box-shadow: 0 0 0 3px rgba(215, 166, 75, .25);
    }

    .fibonacci-card[aria-disabled="true"] {
      cursor: not-allowed;
    }

    .fibonacci-card[aria-disabled="true"]:not([aria-pressed="true"]) {
      color: var(--ink-soft);
      background: var(--foam);
    }

    .card-selection {
      display: block;
      font-family: "Segoe UI", "Trebuchet MS", sans-serif;
      font-size: .75rem;
    }

    .fibonacci-card--coffee {
      display: grid;
      align-content: center;
      justify-items: center;
      gap: .15rem;
      font-family: inherit;
      font-size: .75rem;
    }

    .fibonacci-card--coffee img {
      width: 2rem;
      height: 2rem;
    }

    .fibonacci-card--coffee[aria-pressed="true"] {
      color: var(--ink);
      background: var(--paper-light);
    }

    .vote-state {
      display: flex;
      align-items: center;
      gap: .75rem;
      margin-top: .75rem;
      color: var(--ink-soft);
      font-size: .9rem;
      font-weight: 700;
    }

    .vote-card-back {
      display: inline-grid;
      width: 32px;
      height: 46px;
      flex: 0 0 auto;
      place-items: center;
      border: 2px solid var(--gold);
      border-radius: .25rem;
      background: repeating-linear-gradient(45deg, var(--sea), var(--sea) 4px, var(--ink) 4px, var(--ink) 7px);
      box-shadow: 0 2px 4px rgba(16, 42, 54, .2);
    }

    .vote-card-back::after {
      width: 14px;
      height: 24px;
      border: 1px solid rgba(252, 248, 237, .8);
      border-radius: 50%;
      content: "";
    }

    .revealed-vote {
      color: var(--ink);
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.2rem;
    }

    .revealed-vote-display {
      display: grid;
      min-width: 5rem;
      justify-items: center;
      gap: .3rem;
    }

    .revealed-vote-artwork {
      width: min(7rem, 24vw);
      height: 3.5rem;
      object-fit: contain;
    }

    .reveal-animation {
      display: grid;
      min-height: 9rem;
      overflow: hidden;
      place-items: center;
      gap: .5rem;
      margin-block: 1rem;
      padding: 1rem;
      border: 1px solid rgba(215, 166, 75, .55);
      border-radius: .5rem;
      background: var(--paper);
      text-align: center;
    }

    .reveal-animation img {
      width: min(16rem, 80%);
      height: 5rem;
      object-fit: contain;
      animation: reveal-ship-sail 2s ease-out both;
    }

    .reveal-animation p {
      margin: 0;
      font-weight: 700;
    }

    @media (prefers-reduced-motion: reduce) {
      .reveal-animation img {
        animation: none;
      }

      .fibonacci-card {
        transition: none;
      }

      .fibonacci-card:not(:disabled):not([aria-disabled="true"]):hover {
        transform: none;
      }
    }

    @keyframes reveal-ship-sail {
      from {
        opacity: .25;
        transform: translateX(-70%) translateY(8px);
      }

      70% {
        opacity: 1;
        transform: translateX(8%);
      }

      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    .revealed-vote-value {
      color: var(--ink);
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.2rem;
      text-align: center;
    }

    .revealed-special-card {
      display: inline-grid;
      min-width: 3.25rem;
      min-height: 3.75rem;
      place-items: center;
      padding: .3rem;
      border: 2px solid var(--sea);
      border-radius: .35rem;
      background: var(--paper-light);
      font-size: 1.25rem;
      text-align: center;
    }

    .revealed-special-card img {
      width: 1.75rem;
      height: 1.75rem;
    }

    .revealed-special-card--coffee {
      gap: .1rem;
      font-family: "Segoe UI", "Trebuchet MS", sans-serif;
      font-size: .65rem;
    }

    .vote-results {
      display: grid;
      gap: .75rem;
      padding-left: 1.5rem;
    }

    .vote-results li {
      padding: 1rem;
      border: 1px solid var(--line);
      border-radius: .5rem;
      background: var(--paper-light);
    }

    .vote-result {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .vote-participant {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .session-record {
      margin-bottom: 1.5rem;
      padding: 1rem 1.25rem;
      border: 1px solid rgba(215, 166, 75, .55);
      border-radius: .5rem;
      background: var(--paper);
    }

    .session-record h2 {
      margin: 0 0 .5rem;
      font-size: 1.15rem;
    }

    .session-record p,
    .session-record ol {
      margin: .25rem 0;
    }

    .agreed-chooser {
      margin-top: 1.5rem;
    }

    .status,
    .error {
      line-height: 1.6;
    }

    .error {
      color: #8a251c;
      font-weight: 700;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: .75rem;
    }

    .artwork {
      position: relative;
      width: min(100%, 440px);
      justify-self: end;
      margin: 0;
      padding: 14px;
      border: 1px solid rgba(215, 166, 75, .55);
      background: var(--paper-light);
      box-shadow: 0 24px 70px rgba(16, 42, 54, .16);
      transform: rotate(2deg);
    }

    .artwork::before {
      position: absolute;
      z-index: -1;
      inset: 18px -18px -18px 18px;
      border: 1px solid rgba(28, 89, 97, .35);
      content: "";
    }

    .artwork img {
      display: block;
      width: 100%;
      max-height: min(65vh, 650px);
      aspect-ratio: 4 / 5;
      object-fit: cover;
      object-position: center 34%;
      background: var(--foam);
    }

    .artwork figcaption {
      padding: .85rem .2rem .1rem;
      color: var(--ink-soft);
      font-size: .72rem;
      line-height: 1.5;
      text-align: center;
    }

    .artwork figcaption a {
      text-underline-offset: .15em;
    }

    .footer {
      display: flex;
      min-height: 68px;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      border-top: 1px solid var(--line);
      color: var(--ink-soft);
      font-size: .8rem;
    }

    .footer p {
      margin: 0;
    }

    @media (max-width: 760px) {
      .topbar,
      .footer {
        width: min(100% - 2rem, 560px);
      }

      .topbar {
        min-height: 72px;
      }

      .topbar-note {
        font-size: .66rem;
        letter-spacing: .1em;
      }

      main {
        width: min(100% - 2rem, 560px);
        grid-template-columns: 1fr;
        gap: 3rem;
        padding-block: 4rem 4.5rem;
      }

      h1 {
        max-width: 12ch;
        font-size: clamp(3.25rem, 13vw, 5rem);
      }

      .artwork {
        width: min(82%, 390px);
        justify-self: center;
      }

      .artwork img {
        max-height: 62vh;
      }

      .room-banner {
        align-items: flex-start;
        flex-direction: column;
      }

      .room-banner > div {
        min-width: 0;
        max-width: 100%;
      }

      .room-artwork {
        width: min(100%, 120px);
        flex: 0 0 auto;
        align-self: flex-end;
      }

      .room-navigation button {
        flex: 1 1 5rem;
      }

      .sound-setting {
        align-items: flex-start;
        flex-wrap: wrap;
      }

      .sound-setting p {
        flex-basis: 100%;
        margin: 0;
      }

      .crew li {
        min-width: 0;
        overflow-wrap: anywhere;
      }

      .participant-identity {
        flex-wrap: wrap;
      }

      .vote-result {
        align-items: flex-start;
        flex-wrap: wrap;
      }

      .vote-participant {
        flex: 1 1 100%;
      }

      .revealed-vote-display {
        margin-inline-start: auto;
      }

      .vote-results {
        padding-left: 1rem;
      }
    }

    @media (max-width: 420px) {
      .room-panel {
        padding: 1rem;
      }

      .topbar-note {
        max-width: 8rem;
        text-align: right;
      }

      .footer {
        align-items: flex-start;
        flex-direction: column;
        justify-content: center;
        padding-block: 1rem;
      }
    }
</style>

<template>
  <div class="page-shell">
    <header class="topbar">
      <a class="brand" href="#top" aria-label="PromptPirates Planning Poker home">
        <span class="brand-mark" aria-hidden="true">PP</span>
        <span>PromptPirates</span>
      </a>
      <span class="topbar-note">Planning Poker</span>
    </header>

    <main id="top">
      <section v-if="!roomId" class="hero-copy" aria-labelledby="hero-title">
        <p class="eyebrow">A better voyage to an estimate</p>
        <h1 id="hero-title">Good estimates. No mutiny.</h1>
        <p class="intro">Bring your crew together to size up the work ahead. Vote privately, reveal together, and find your way forward as a team.</p>
        <form class="room-controls" @submit.prevent="createRoom">
          <p>Your pirate name and avatar are chosen when you join. No name to enter.</p>
          <button type="submit">Start a new room</button>
        </form>
        <p class="error" role="alert">{{ error }}</p>
      </section>

      <figure v-if="!roomId" class="artwork">
        <img :src="captainImage" alt="Howard Pyle's illustration of a pirate captain in a red coat, holding a flintlock on a ship's deck" width="1800" height="2816">
        <figcaption>
          <a href="https://commons.wikimedia.org/wiki/File:Pyle_pirate_handsome.jpg" target="_blank" rel="noreferrer">Pirate illustration by Howard Pyle</a>, public domain.
        </figcaption>
      </figure>

      <section v-if="roomId" class="room-panel" aria-labelledby="room-title">
        <div class="room-banner">
          <div>
            <p class="eyebrow">Welcome aboard</p>
            <h1 id="room-title">Your crew's room</h1>
          </div>
          <figure class="room-artwork">
            <img :src="captainImage" alt="" width="1800" height="2816">
            <figcaption>
              <a href="https://commons.wikimedia.org/wiki/File:Pyle_pirate_handsome.jpg" target="_blank" rel="noreferrer">Howard Pyle</a>, public domain.
            </figcaption>
          </figure>
        </div>
        <p>Room: <strong>{{ roomId }}</strong></p>
        <p class="status" role="status">{{ statusText }}</p>
        <p class="status" role="status" aria-atomic="true">{{ roomAnnouncement }}</p>
        <p class="error" role="alert">{{ error }}</p>
        <nav class="room-navigation" aria-label="Room screens">
          <button type="button" :aria-pressed="roomView === 'room'" @click="roomView = 'room'">Room</button>
          <button type="button" :aria-pressed="roomView === 'voting'" @click="roomView = 'voting'">Voting</button>
          <button type="button" :aria-pressed="roomView === 'results'" @click="roomView = 'results'">Results</button>
        </nav>
        <div class="sound-setting">
          <label>
            <input v-model="soundEnabled" type="checkbox">
            Play reveal sound effects
          </label>
          <p v-if="soundError" role="status">{{ soundError }}</p>
        </div>
        <div v-if="revealAnimationActive" class="reveal-animation">
          <img :src="VOTE_ARTWORK['34'].src" alt="" aria-hidden="true">
          <p role="status">Revealing the votes...</p>
          <button type="button" @click="skipRevealAnimation">Skip animation</button>
        </div>
        <section v-if="supportsAgreedValues" class="session-record" aria-labelledby="session-record-title" aria-live="polite">
          <h2 id="session-record-title">Item {{ currentItemNumber }}</h2>
          <p v-if="agreedValue !== null">Agreed value for item {{ currentItemNumber }}: <strong>{{ agreedValue }}</strong></p>
          <p v-if="sessionItems.length === 0">No agreed values yet.</p>
          <ol v-else aria-label="Agreed values for earlier items">
            <li v-for="(value, index) in sessionItems" :key="index">
              Item {{ index + 1 }}: agreed <strong>{{ value }}</strong>
            </li>
          </ol>
        </section>
        <div v-if="roomView === 'room'">
          <div v-if="roomState" class="room-controls">
            <label for="room-link">Share this link with your teammates</label>
            <input id="room-link" type="url" :value="roomLink" readonly>
            <button type="button" @click="copyLink">Copy room link</button>
            <p role="status">{{ copyStatus }}</p>
          </div>
          <form class="room-controls" @submit.prevent="rejoinRoom">
            <p>Rejoining gives you a new pirate name and avatar. Your previous vote and host role are not restored.</p>
            <div class="actions">
              <button type="submit" :disabled="connectionStatus === 'connecting'">Rejoin room</button>
              <button type="button" @click="leaveRoom">Leave room</button>
            </div>
          </form>
          <h2>Crew aboard</h2>
          <p v-if="roomState">{{ roomState.users.length }} participant(s) connected.</p>
          <p v-else>Participant list unavailable until connected.</p>
          <ul class="crew" aria-live="polite" aria-label="Room participants">
            <li v-for="participant in participants" :key="participant.id">
              <div class="participant-identity">
                <span class="pirate-avatar" role="img" :aria-label="`Pirate avatar: ${pirateAvatarFor(participant.id).label}`">{{ pirateAvatarFor(participant.id).symbol }}</span>
                <strong>{{ participant.name }}</strong> ({{ participant.id }})
              </div>
              <span v-if="participant.id === userId"> - You</span>
              <span v-if="participant.id === roomState.hostId"> - Host</span>
              <div v-if="roomState && !revealAnimationActive" class="vote-state">
                <span v-if="roomState.revealed && participant.hasVoted" class="revealed-vote">
                  Vote: {{ roomState.votes?.[participant.id] ?? "unavailable" }}
                </span>
                <span v-else-if="roomState.revealed">No vote submitted</span>
                <template v-else-if="participant.hasVoted">
                  <span class="vote-card-back" aria-hidden="true"></span>
                  <span>Vote cast; value hidden</span>
                </template>
                <span v-else>Still waiting to vote</span>
              </div>
            </li>
          </ul>
        </div>
        <section v-else-if="roomView === 'voting'" class="room-placeholder voting-panel" aria-labelledby="voting-title">
          <h2 id="voting-title">Choose your estimate</h2>
          <p v-if="!roomState">Voting is available when you are connected to the room.</p>
          <p v-else-if="roomState.revealed" class="status" role="status">Voting is locked until reset.</p>
          <p v-else-if="pendingCard !== null" class="status" role="status">Recording your vote...</p>
          <p v-else-if="currentParticipant?.hasVoted" class="status" role="status">
            Your vote is recorded. You can choose a different card until the host reveals the votes.
          </p>
          <div class="fibonacci-deck" role="group" aria-label="Estimation voting cards">
            <button
              v-for="card in VOTING_CARDS"
              :key="card.value"
              type="button"
              class="fibonacci-card"
              :class="{ 'fibonacci-card--coffee': card.kind === 'coffee' }"
              :aria-disabled="!canVote"
              :aria-label="card.label"
              :aria-pressed="selectedCard === card.value"
              @click="vote(card.value)"
            >
              <img v-if="card.kind === 'coffee'" :src="coffeeCupImage" alt="">
              <span v-else>{{ card.value }}</span>
              <span v-if="card.kind === 'coffee'" aria-hidden="true">Break</span>
              <span v-if="selectedCard === card.value" class="card-selection" aria-hidden="true">Selected</span>
            </button>
          </div>
        </section>
        <section v-else class="room-placeholder" aria-labelledby="results-title" aria-live="polite">
          <h2 id="results-title">Results</h2>
          <div v-if="canReveal || canClearVotes" class="room-controls">
            <button type="button" @click="canReveal ? revealVotes() : clearVotes()">
              {{ canReveal ? "Reveal votes" : agreedValue !== null ? `Start item ${currentItemNumber + 1}` : "Clear votes and vote again" }}
            </button>
          </div>
          <p v-if="roomState && !roomState.revealed">Votes remain hidden until the host reveals them.</p>
          <p v-else-if="roomState?.revealed && !revealAnimationActive && revealedVotes.length === 0">No votes were cast.</p>
          <ol v-else-if="roomState?.revealed && !revealAnimationActive" class="vote-results">
            <li v-for="vote in displayedVotes" :key="vote.participantId">
              <div class="vote-result">
                <span class="vote-participant">
                  <span class="pirate-avatar" role="img" :aria-label="`Pirate avatar: ${vote.participantAvatar.label}`">{{ vote.participantAvatar.symbol }}</span>
                  <span>{{ vote.participantName }} ({{ vote.participantId }})</span>
                </span>
                <span class="revealed-vote-display">
                  <img
                    v-if="vote.artwork"
                    class="revealed-vote-artwork"
                    :src="vote.artwork.src"
                    :alt="vote.artwork.alt"
                  >
                  <strong class="revealed-vote-value">
                    {{ vote.displayValue }}
                  </strong>
                </span>
              </div>
            </li>
          </ol>
          <div v-if="canAgree" class="agreed-chooser">
            <h3 id="agreed-title">Choose the agreed value for item {{ currentItemNumber }}</h3>
            <div class="fibonacci-deck" role="group" aria-labelledby="agreed-title">
              <button
                v-for="value in FIBONACCI_CARDS"
                :key="value"
                type="button"
                class="fibonacci-card"
                :aria-pressed="agreedValue === value"
                @click="agreeValue(value)"
              >{{ value }}<span v-if="agreedValue === value" class="card-selection" aria-hidden="true">Selected</span></button>
            </div>
          </div>
        </section>
      </section>
    </main>

    <footer class="footer">
      <p>Planning Poker by PromptPirates</p>
      <p>Gather your crew with a shared room link.</p>
    </footer>
  </div>
</template>
