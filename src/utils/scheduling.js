/**
 * Venue scheduling and conflict-detection utilities.
 * Pure functions shared across DataContext and test suites.
 */

/**
 * Determine whether two HH:MM time intervals overlap.
 * Adjacent slots (e.g. 10:00-12:00 and 12:00-14:00) do not overlap.
 */
export function hasTimeOverlap(startA, endA, startB, endB) {
  if (!startA || !endA || !startB || !endB) return false;
  if (startA >= endA || startB >= endB) return false;
  return startA < endB && endA > startB;
}

/**
 * Check confirmed schedule events and active pending requests for venue clashes.
 */
export function findScheduleConflict({
  venue,
  date,
  startTime,
  endTime,
  schedule = [],
  requests = [],
  excludeRequestId = null
}) {
  if (!venue || venue === 'None / Equipment Only' || !date || !startTime || !endTime) {
    return { hasConflict: false };
  }

  const scheduleConflict = schedule.find(item => {
    if (excludeRequestId && item.requestId === excludeRequestId) return false;
    if (item.venue !== venue || item.date !== date) return false;
    return hasTimeOverlap(startTime, endTime, item.startTime, item.endTime);
  });

  if (scheduleConflict) {
    return {
      hasConflict: true,
      source: 'Confirmed Schedule',
      conflictingEvent: scheduleConflict.title,
      time: `${scheduleConflict.startTime} - ${scheduleConflict.endTime}`
    };
  }

  const requestConflict = requests.find(req => {
    if (excludeRequestId && req.requestId === excludeRequestId) return false;
    if (req.status === 'Rejected' || req.status === 'Cancelled') return false;
    if (req.venue !== venue || req.requestedDate !== date) return false;
    return hasTimeOverlap(startTime, endTime, req.startTime, req.endTime);
  });

  if (requestConflict) {
    return {
      hasConflict: true,
      source: `Request [${requestConflict.status}]`,
      conflictingEvent: requestConflict.title,
      time: `${requestConflict.startTime} - ${requestConflict.endTime}`
    };
  }

  return { hasConflict: false };
}
