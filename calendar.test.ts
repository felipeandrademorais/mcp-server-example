import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildUtcDayRange, dateInputSchema, formatCalendarEvents } from './calendar.ts';

describe('dateInputSchema', () => {
    it('accepts valid ISO date strings', () => {
        const parsed = dateInputSchema.safeParse('2025-11-12');
        assert.equal(parsed.success, true);
    });

    it('rejects invalid date strings', () => {
        const parsed = dateInputSchema.safeParse('not-a-date');
        assert.equal(parsed.success, false);
    });
});

describe('buildUtcDayRange', () => {
    it('returns a 24-hour UTC window starting at 00:00:00.000Z', () => {
        const range = buildUtcDayRange('2025-11-12T15:30:00Z');
        assert.equal(range.timeMin, '2025-11-12T00:00:00.000Z');
        assert.equal(range.timeMax, '2025-11-13T00:00:00.000Z');
    });
});

describe('formatCalendarEvents', () => {
    it('formats timed events, all-day events, and missing titles', () => {
        const formatted = formatCalendarEvents([
            {
                summary: 'Architecture Sync',
                start: { dateTime: '2025-11-12T10:00:00-03:00' },
            },
            {
                summary: 'Offsite',
                start: { date: '2025-11-12' },
            },
            {
                start: { dateTime: '2025-11-12T16:00:00-03:00' },
            },
        ]);

        assert.deepEqual(formatted, [
            'Architecture Sync at 2025-11-12T10:00:00-03:00',
            'Offsite at 2025-11-12',
            'Sem título at 2025-11-12T16:00:00-03:00',
        ]);
    });

    it('returns an empty array when there are no events', () => {
        assert.deepEqual(formatCalendarEvents([]), []);
    });
});
