/**
 * Formats a UTC ISO string to the user's local browser timezone.
 */
export function formatToLocal(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Formats a UTC ISO string to local time only (e.g. 10:30 AM).
 */
export function formatToLocalTime(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Formats a UTC ISO string to local date only (e.g. Wed, Jul 1).
 */
export function formatToLocalDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Gets the user's local timezone string (e.g. "Asia/Kolkata").
 */
export function getLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (e) {
    return 'UTC';
  }
}

/**
 * Converts a datetime-local input string (which is in local browser time) to a UTC ISO string.
 */
export function toUTCISOString(localDateTimeString: string): string {
  if (!localDateTimeString) return '';
  const date = new Date(localDateTimeString);
  return date.toISOString();
}

/**
 * Checks if a candidate slot overlaps with another slot.
 */
export function areSlotsOverlapping(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date
): boolean {
  return startA < endB && endA > startB;
}

/**
 * Converts a UTC ISO string to a local YYYY-MM-DD string.
 */
export function formatToLocalInputDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Converts a UTC ISO string to a local 24h HH:MM string.
 */
export function formatToLocalInputTime(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Formats a slot range into a readable string showing date and start/end time.
 */
export function formatSlotRange(startIso: string, endIso: string): string {
  if (!startIso || !endIso) return '';
  const start = new Date(startIso);
  const end = new Date(endIso);
  
  const dateStr = start.toLocaleDateString(undefined, {
    dateStyle: 'medium',
  });
  
  const startTimeStr = start.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  
  const endTimeStr = end.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  
  if (start.toDateString() !== end.toDateString()) {
    const endDateStr = end.toLocaleDateString(undefined, {
      dateStyle: 'medium',
    });
    return `${dateStr}, ${startTimeStr} - ${endDateStr}, ${endTimeStr}`;
  }
  
  return `${dateStr}, ${startTimeStr} - ${endTimeStr}`;
}
