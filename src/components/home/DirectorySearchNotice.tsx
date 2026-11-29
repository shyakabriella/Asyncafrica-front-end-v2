export default async function DirectorySearchNotice({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const keyword = typeof q === "string" ? q.trim().slice(0, 120) : "";

  if (!keyword) return null;

  return (
    <p className="mt-4 break-words rounded-lg border border-line bg-background p-4 text-sm leading-6 text-muted">
      Keyword entered: <strong className="text-brand">{keyword}</strong>. Search results will be available once listings are connected.
    </p>
  );
}
