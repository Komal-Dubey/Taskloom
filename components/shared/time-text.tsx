"use client";

import { useSyncExternalStore } from "react";
import { fullDate, timeAgo } from "@/lib/dates";

const subscribe = () => () => {};

// Dates render only in the browser, so they use the visitor's time zone
export function TimeText({ value, ago }: { value: string; ago?: boolean }) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const text = ago ? timeAgo(value) : fullDate(value);

  return <time dateTime={value}>{ready ? text : ""}</time>;
}
