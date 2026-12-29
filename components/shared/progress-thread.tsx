type Props = { done: number; total: number; color: string };

export function ProgressThread({ done, total, color }: Props) {
  const share = total > 0 ? done / total : 0;

  return (
    <div
      role="progressbar"
      aria-valuenow={done}
      aria-valuemax={total}
      aria-label="Finished tasks"
      className="h-2 overflow-hidden rounded-full bg-muted"
    >
      <div
        className="h-full rounded-full"
        style={{ width: `${share * 100}%`, backgroundColor: color }}
      />
    </div>
  );
}
