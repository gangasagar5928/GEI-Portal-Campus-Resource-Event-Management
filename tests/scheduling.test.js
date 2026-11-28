import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hasTimeOverlap, findScheduleConflict } from '../src/utils/scheduling.js';

describe('hasTimeOverlap', () => {
  it('detects overlapping intervals', () => {
    assert.equal(hasTimeOverlap('10:00', '12:00', '11:00', '13:00'), true);
    assert.equal(hasTimeOverlap('09:00', '15:00', '10:00', '12:00'), true);
  });

  it('treats adjacent back-to-back slots as non-overlapping', () => {
    assert.equal(hasTimeOverlap('10:00', '12:00', '12:00', '14:00'), false);
    assert.equal(hasTimeOverlap('12:00', '14:00', '10:00', '12:00'), false);
  });

  it('rejects missing or inverted intervals', () => {
    assert.equal(hasTimeOverlap('', '12:00', '10:00', '11:00'), false);
    assert.equal(hasTimeOverlap('14:00', '12:00', '10:00', '15:00'), false);
  });
});

describe('findScheduleConflict', () => {
  const sampleSchedule = [
    {
      eventId: 'sch-1',
      requestId: 'req-1',
      title: 'TechFest Keynote',
      venue: 'Main Auditorium',
      date: '2026-12-10',
      startTime: '10:00',
      endTime: '13:00'
    }
  ];

  const sampleRequests = [
    {
      requestId: 'req-2',
      title: 'Dance Rehearsal',
      venue: 'Main Auditorium',
      requestedDate: '2026-12-10',
      startTime: '14:00',
      endTime: '16:00',
      status: 'Under Review'
    },
    {
      requestId: 'req-3',
      title: 'Cancelled Meetup',
      venue: 'Main Auditorium',
      requestedDate: '2026-12-10',
      startTime: '16:00',
      endTime: '18:00',
      status: 'Rejected'
    }
  ];

  it('flags overlap against confirmed schedule events', () => {
    const res = findScheduleConflict({
      venue: 'Main Auditorium',
      date: '2026-12-10',
      startTime: '12:00',
      endTime: '14:00',
      schedule: sampleSchedule,
      requests: sampleRequests
    });
    assert.equal(res.hasConflict, true);
    assert.equal(res.source, 'Confirmed Schedule');
    assert.equal(res.conflictingEvent, 'TechFest Keynote');
  });

  it('flags overlap against active pending requests', () => {
    const res = findScheduleConflict({
      venue: 'Main Auditorium',
      date: '2026-12-10',
      startTime: '15:00',
      endTime: '17:00',
      schedule: sampleSchedule,
      requests: sampleRequests
    });
    assert.equal(res.hasConflict, true);
    assert.equal(res.source, 'Request [Under Review]');
    assert.equal(res.conflictingEvent, 'Dance Rehearsal');
  });

  it('ignores rejected or excluded requests and equipment-only bookings', () => {
    const rejectedSlot = findScheduleConflict({
      venue: 'Main Auditorium',
      date: '2026-12-10',
      startTime: '16:00',
      endTime: '18:00',
      schedule: sampleSchedule,
      requests: sampleRequests
    });
    assert.equal(rejectedSlot.hasConflict, false);

    const excludedSlot = findScheduleConflict({
      venue: 'Main Auditorium',
      date: '2026-12-10',
      startTime: '14:00',
      endTime: '16:00',
      schedule: sampleSchedule,
      requests: sampleRequests,
      excludeRequestId: 'req-2'
    });
    assert.equal(excludedSlot.hasConflict, false);

    const equipOnly = findScheduleConflict({
      venue: 'None / Equipment Only',
      date: '2026-12-10',
      startTime: '10:00',
      endTime: '13:00',
      schedule: sampleSchedule,
      requests: sampleRequests
    });
    assert.equal(equipOnly.hasConflict, false);
  });
});
