import { useSyncExternalStore } from "react";
import { toDay } from "@/lib/days";

const subscribe = () => () => {};

// The visitor's own date. It is null on the server, which has another time zone.
export function useToday() {
  return useSyncExternalStore(subscribe, () => toDay(new Date()), () => null);
}
