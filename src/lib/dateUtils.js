/**
 * Returns a human-readable "time ago" string from an ISO timestamp.
 */
export function formatDistanceToNow(isoString) {
  if (!isoString) return '';
  const now = new Date();
  const date = new Date(isoString);
  const diffMs = now - date;
  const diffSeconds = Math.floor(diffMs / 1000);

  if (diffSeconds < 60) return 'Baru saja';
  if (diffSeconds < 3600) {
    const m = Math.floor(diffSeconds / 60);
    return `${m} menit lalu`;
  }
  if (diffSeconds < 86400) {
    const h = Math.floor(diffSeconds / 3600);
    return `${h} jam lalu`;
  }
  if (diffSeconds < 2592000) {
    const d = Math.floor(diffSeconds / 86400);
    return `${d} hari lalu`;
  }
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
