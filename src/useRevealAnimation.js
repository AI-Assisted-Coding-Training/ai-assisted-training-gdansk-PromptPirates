import { onScopeDispose, ref, watch } from "vue";

export const REVEAL_ANIMATION_DURATION_MS = 2000;

function getMotionQuery() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)");
}

export function useRevealAnimation(roomState, {
  timers = {
    set: (callback, delay) => setTimeout(callback, delay),
    clear: (timerId) => clearTimeout(timerId)
  },
  motionQuery = getMotionQuery()
} = {}) {
  const isActive = ref(false);
  let timerId = null;

  function stop() {
    if (timerId !== null) {
      timers.clear(timerId);
      timerId = null;
    }
    isActive.value = false;
  }

  function onMotionPreferenceChange(event) {
    if (event.matches) stop();
  }

  motionQuery?.addEventListener("change", onMotionPreferenceChange);

  watch(() => roomState.value?.revealed, (revealed, previous) => {
    if (revealed === true && previous !== true) {
      stop();
      if (motionQuery?.matches) return;
      isActive.value = true;
      timerId = timers.set(() => {
        timerId = null;
        isActive.value = false;
      }, REVEAL_ANIMATION_DURATION_MS);
    } else if (revealed !== true) {
      stop();
    }
  }, { flush: "sync" });

  onScopeDispose(() => {
    stop();
    motionQuery?.removeEventListener("change", onMotionPreferenceChange);
  });
  return { isActive, stop };
}
