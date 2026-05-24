interface MetricRowProps {
  label: string;
  value: string | number | null | undefined;
  mono?: boolean;
}

export function MetricRow({ label, value, mono }: MetricRowProps) {
  const display =
    value === null || value === undefined || value === "" ? "—" : String(value);

  return (
    <div className="flex items-start justify-between gap-3 py-1.5">
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd
        className={`text-right text-xs text-ink ${mono ? "font-mono" : "font-medium"}`}
      >
        {display}
      </dd>
    </div>
  );
}
