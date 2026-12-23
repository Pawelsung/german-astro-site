// Only pass ids that can be scheduled. Queued words count as in review,
// but the progress bar starts moving after the first practice.
export function mapStats(ids, mastery) {
  let inReview = 0;
  let started = 0;
  let learned = 0;
  for (const id of ids) {
    const status = mastery(id);
    if (status === 'new') continue;
    if (status === 'learned') learned++;
    else inReview++;
    if (status !== 'queued') started++;
  }
  return { inReview, started, learned };
}
