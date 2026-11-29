export type InternshipReviewEntry = {
  id: string;
  action: string;
  actor: string;
  recordedAt: string;
  summary?: string;
};

export default function InternshipReviewPanel({ title, description, entries = [] }: {
  title: string; description: string; entries?: InternshipReviewEntry[];
}) {
  return (
    <section className="ui-card p-4 sm:p-5">
      <h2 className="font-semibold text-brand">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
      {entries.length > 0 && (
        <ol className="mt-4 divide-y divide-line text-sm">
          {entries.map((entry) => (
            <li key={entry.id} className="py-3 [overflow-wrap:anywhere]">
              <p className="font-semibold text-brand">{entry.action}</p>
              <p className="mt-1 text-muted">{entry.actor} · <time dateTime={entry.recordedAt}>{entry.recordedAt}</time></p>
              {entry.summary && <p className="mt-1 text-muted">{entry.summary}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
