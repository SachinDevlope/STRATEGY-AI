/** Horizontal rule with a centred label, used between the password form and OAuth. */
export default function OrDivider({ label = "or" }: { label?: string }) {
  return (
    <div className="flex items-center gap-4" role="separator">
      <span className="h-px flex-grow bg-outline-variant" />
      <span className="text-body-sm text-on-surface-variant">
        {label}
      </span>
      <span className="h-px flex-grow bg-outline-variant" />
    </div>
  );
}
