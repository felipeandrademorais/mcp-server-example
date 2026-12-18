import { z } from 'zod';

export interface CalendarEventLike {
    summary?: string | null;
    start?: {
        dateTime?: string | null;
        date?: string | null;
    } | null;
}

export const dateInputSchema = z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Invalid date format. Please provide a valid date string.',
});

export function buildUtcDayRange(date: string): { timeMin: string; timeMax: string } {
    const start = new Date(date);
    start.setUTCHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);

    return {
        timeMin: start.toISOString(),
        timeMax: end.toISOString(),
    };
}

export function formatCalendarEvents(events: readonly CalendarEventLike[]): string[] {
    return events.map((event) => {
        const startTime = event.start?.dateTime || event.start?.date || '';
        const summary = event.summary || 'Sem título';
        return `${summary} at ${startTime}`;
    });
}
