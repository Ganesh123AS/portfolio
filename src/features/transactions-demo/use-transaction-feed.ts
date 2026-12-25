import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";

import { SimulatedBank } from "@/core/transactions/simulated-bank";
import {
  type ConnectionState,
  emptyFeed,
  type FeedState,
  updateFeed,
} from "@/core/transactions/transactions";

export interface TransactionFeed {
  readonly feed: FeedState;
  readonly isPaused: boolean;
  readonly drop: () => void;
  readonly reconnect: () => void;
  readonly togglePause: () => void;
}

export const tickLength = 1400;

export const stepLengths: Readonly<Record<Exclude<ConnectionState, "live">, number>> = {
  connecting: 700,
  offline: 6000,
  reconnecting: 1400,
  "catching-up": 1200,
};

export function useTransactionFeed(): TransactionFeed {
  const bank = useRef<SimulatedBank | undefined>(undefined);
  const [feed, dispatch] = useReducer(updateFeed, emptyFeed);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const { connection, lastSequence } = feed;

  const readNews = useEffectEvent(() => bank.current?.eventsAfter(lastSequence) ?? []);

  const tick = useEffectEvent(() => {
    bank.current?.tick();
    if (connection === "live") dispatch({ kind: "events", events: readNews() });
  });

  const takeNextStep = useEffectEvent(() => {
    switch (connection) {
      case "connecting":
        dispatch({ kind: "events", events: readNews() });
        dispatch({ kind: "connection", connection: "live" });
        break;
      case "offline":
        dispatch({ kind: "connection", connection: "reconnecting" });
        break;
      case "reconnecting":
        dispatch({ kind: "connection", connection: "catching-up" });
        break;
      case "catching-up":
        dispatch({ kind: "caught-up", events: readNews() });
        break;
      case "live":
        break;
    }
  });

  useEffect(() => {
    bank.current ??= new SimulatedBank();
    if (isPaused) return;
    const timer = window.setInterval(() => {
      tick();
    }, tickLength);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPaused]);

  useEffect(() => {
    if (connection === "live") return;
    const timer = window.setTimeout(() => {
      takeNextStep();
    }, stepLengths[connection]);
    return () => {
      window.clearTimeout(timer);
    };
  }, [connection]);

  return {
    feed,
    isPaused,
    drop() {
      dispatch({ kind: "connection", connection: "offline" });
    },
    reconnect() {
      dispatch({ kind: "connection", connection: "reconnecting" });
    },
    togglePause() {
      setIsPaused((current) => !current);
    },
  };
}
