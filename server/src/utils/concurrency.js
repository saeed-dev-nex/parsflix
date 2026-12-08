// Run async work over a list with a bounded number of concurrent tasks,
// preserving result order. Used by the TMDB import services so a long
// movie/series import does not perform hundreds of strictly sequential
// network round-trips.
export async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const runners = Array.from(
    { length: Math.max(1, Math.min(limit, items.length)) },
    async () => {
      while (nextIndex < items.length) {
        const current = nextIndex++;
        results[current] = await worker(items[current], current);
      }
    }
  );
  await Promise.all(runners);
  return results;
}
export default mapWithConcurrency;
