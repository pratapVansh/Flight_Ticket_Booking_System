import { useEffect, useState } from "react";
import { errorMessage, listFlights } from "../api.js";

const LOADING = { flights: null, error: null };

// The pause after each answer. With the request itself, a change made elsewhere
// shows within 5 seconds.
const PAUSE = 4500;

// Returns all flights and keeps them up to date. `flights` is null until they load.
// If an update fails, the old flights stay and `error` is set too.
export function useFlights() {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer;

    async function load() {
      try {
        const flights = await listFlights(controller.signal);
        setState({ flights, error: null });
      } catch (error) {
        if (controller.signal.aborted) return;
        setState((old) => ({ ...old, error: errorMessage(error) }));
      }
      // Starts only after an answer, so a slow API never gets overlapping calls.
      if (!controller.signal.aborted) timer = setTimeout(load, PAUSE);
    }

    load();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt]);

  // Browsers slow down timers in hidden tabs, so update when the tab is shown again.
  useEffect(() => {
    function onShow() {
      if (!document.hidden) refresh();
    }
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, []);

  function refresh() {
    setAttempt((n) => n + 1);
  }

  function retry() {
    setState(LOADING);
    refresh();
  }

  return { ...state, retry, refresh };
}
