import { addDays, getWeekday, isDay } from "@/lib/days";
import type { Person, Priority } from "@/lib/types";

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const PRIORITIES: Priority[] = ["high", "medium", "low"];

function readDay(word: string, today: string) {
  if (word === "today") return today;
  if (word === "tomorrow") return addDays(today, 1);
  if (isDay(word)) return word;

  const weekday = WEEKDAYS.indexOf(word);
  if (weekday < 0) return null;
  const days = (weekday - getWeekday(today) + 7) % 7;
  return addDays(today, days || 7);
}

function findPerson(text: string, people: Person[]) {
  const matches = people.filter((person) => person.username.startsWith(text));
  return matches.find((person) => person.username === text) ?? (matches.length === 1 ? matches[0] : null);
}

// "Fix login @rahul tomorrow !high" becomes a title, a person, a date and a priority.
// The date must be the last word, so "Write monday report" keeps its title.
export function readQuickAdd(text: string, people: Person[], today: string) {
  let person: Person | null = null;
  let priority: Priority = "none";

  const words = text.trim().split(/\s+/).filter((word) => {
    const value = word.slice(1).toLowerCase();
    if (word.startsWith("@") && value) {
      const found = findPerson(value, people);
      if (found) person = found;
      return !found;
    }
    if (word.startsWith("!")) {
      const found = PRIORITIES.find((item) => item === value);
      if (found) priority = found;
      return !found;
    }
    return true;
  });

  const due = readDay(words.at(-1)?.toLowerCase() ?? "", today);
  if (due) words.pop();

  return {
    title: words.join(" "),
    person: person as Person | null,
    priority: priority as Priority,
    due,
  };
}
