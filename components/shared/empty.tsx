type Props = { title: string; text: string; children?: React.ReactNode };

export function Empty({ title, text, children }: Props) {
  return (
    <div className="flex flex-col items-start gap-1 rounded-xl border border-dashed border-input p-6 sm:p-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="max-w-prose text-muted-foreground">{text}</p>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
