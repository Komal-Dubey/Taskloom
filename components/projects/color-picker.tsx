import { COLORS } from "@/lib/colors";

export function ColorPicker({ value }: { value: string }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Thread colour</legend>
      <div className="relative flex gap-2.5">
        {COLORS.map((color) => (
          <label key={color.id} title={color.label} className="cursor-pointer">
            <input
              type="radio"
              name="color"
              value={color.id}
              defaultChecked={color.id === value}
              aria-label={color.label}
              className="peer sr-only"
            />
            <span
              className="block size-9 rounded-full ring-offset-2 ring-offset-popover peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring"
              style={{ backgroundColor: color.value }}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
