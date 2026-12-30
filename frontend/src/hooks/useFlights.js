import { useEffect, useState } from "react";
import { errorMessage, listFlights } from "../api.js";

const LOADING = { flights: null, error: null, code: "" };

// The pause after each answer. With the request itself, a change made elsewhere
// shows within 5 seconds.
const PAUSE = 4500;

// Returns the flights that match `code` and keeps them up to date.
// `flights` is null until they load. If an update fails, the old flights stay and
// `error` is set too. The returned `code` is the search the flights belong to.
export function useFlights(code) {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer;

    async function load() {
      try {
        const flights = await listFlights(code, controller.signal);
        setState({ flights, error: null, code });
      } catch (error) {
        if (controller.signal.aborted) return;
        setState((old) => ({
          flights: old.code === code ? old.flights : null,
          error: errorMessage(error),
          code,
        }));
      }
      // Starts only after an answer, so a slow API never gets overlapping calls.
      if (!controller.signal.aborted) timer = setTimeout(load, PAUSE);
    }

    // Wait for a pause in typing. Load at once when there is no search.
    timer = setTimeout(load, code ? 250 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [code, attempt]);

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
