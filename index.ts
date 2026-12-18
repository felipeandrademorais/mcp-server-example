import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { google } from 'googleapis';
import dotenv from 'dotenv';
import { buildUtcDayRange, dateInputSchema, formatCalendarEvents } from './calendar.ts';

dotenv.config();

const server = new McpServer({
    name: 'mcp-server-example',
    version: '1.0.0',
});

server.tool(
    'getMyCalendarDataByDate',
    {
        date: dateInputSchema,
    },
    async ({ date }) => {
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(await getMyCalendarDataByDate(date)),
                },
            ],
        };
    }
);

async function getMyCalendarDataByDate(date: string) {
    const calendar = google.calendar({
        version: 'v3',
        auth: process.env.GOOGLE_PUBLIC_API_KEY,
    });

    const { timeMin, timeMax } = buildUtcDayRange(date);

    try {
        const response = await calendar.events.list({
            calendarId: process.env.CALENDAR_ID,
            timeMin,
            timeMax,
            maxResults: 10,
            showDeleted: false,
            showHiddenInvitations: false,
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = response.data.items || [];
        const meetings = formatCalendarEvents(events);

        return { meetings };
    } catch (error) {
        console.error(error);
        const message = error instanceof Error ? error.message : String(error);
        return { error: message };
    }
}

async function init() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

init();
