import { useEffect, useState } from "react";
import { errorMessage, listFlights } from "../api.js";

const LOADING = { flights: null, error: null, code: "" };

// Returns the flights that match `code`. `flights` is null until they load.
// The returned `code` is the search the current flights belong to.
export function useFlights(code) {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    // Wait for a pause in typing. Load at once when there is no search.
    const timer = setTimeout(
      async () => {
        try {
          const flights = await listFlights(code, controller.signal);
          setState({ flights, error: null, code });
        } catch (error) {
          if (controller.signal.aborted) return;
          // A failed refresh keeps the list, so a booking confirmation stays visible.
          setState((old) =>
            old.flights && old.code === code
              ? old
              : { flights: null, error: errorMessage(error), code },
          );
        }
      },
      code ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [code, attempt]);

  function refresh() {
    setAttempt((n) => n + 1);
  }

  function retry() {
    setState(LOADING);
    refresh();
  }

  return { ...state, retry, refresh };
}
