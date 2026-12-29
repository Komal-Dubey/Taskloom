export const COLORS = [
  { id: "orange", label: "Orange", value: "#d2521a" },
  { id: "teal", label: "Teal", value: "#0f7f76" },
  { id: "plum", label: "Plum", value: "#98407f" },
  { id: "moss", label: "Moss", value: "#5c7a1f" },
  { id: "ochre", label: "Ochre", value: "#a56a06" },
  { id: "slate", label: "Slate", value: "#5b6472" },
];

export function getColor(id: string) {
  return (COLORS.find((color) => color.id === id) ?? COLORS[0]).value;
}
