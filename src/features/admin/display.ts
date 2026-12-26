export function rackGroup(rack: string): string {
  return (
    rack
      .trim()
      .match(/^[a-z]+/i)?.[0]
      .toUpperCase() || "_"
  );
}
/** Legacy collections without dates retain their persisted insertion order, newest last. */
export function newestFirst<T extends { id: string; createdAt?: string }>(rows: T[]): T[] {
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      if (a.row.createdAt && b.row.createdAt)
        return b.row.createdAt.localeCompare(a.row.createdAt) || b.row.id.localeCompare(a.row.id);
      return b.index - a.index;
    })
    .map(({ row }) => row);
}
