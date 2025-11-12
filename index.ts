import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { google } from "googleapis";
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const server = new McpServer({
    name: "mcp-server-example",
    version: "1.0.0"
})

server.tool(
    "getMyCalendarDataByDate",
    {
        date: z.string().refine((val) => !isNaN(Date.parse(val)), {
            message: "Invalid date format. Please provide a valid date string.",
        }),
    },
    async ({ date }) => {
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(await getMyCalendarDataByDate(date)),
                },
            ],
        };
    }
);

async function getMyCalendarDataByDate(date) {
    const calendar = google.calendar({
        version: "v3",
        auth: process.env.GOOGLE_PUBLIC_API_KEY,
    });

    //calcular início e fim do dia
    const start = new Date(date);
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setUTCDate(end.getUTCDate() + 1);

    try {
        const response = await calendar.events.list({
            calendarId: process.env.CALENDAR_ID,
            timeMin: start.toISOString(),
            timeMax: end.toISOString(),
            maxResults: 10,
            showDeleted: false,
            showHiddenInvitations: false,
            singleEvents: true,
            orderBy: 'startTime',
        })

        const events = response.data.items || [];
        const meetings = events
            .map((event) => {
                const start = event.start?.dateTime || event.start?.date || "";
                const summary = event.summary || "Sem título";
                return `${summary} at ${start}`;
            });

        if (meetings.length > 0) {
            return {
                meetings,
            };
        } else {
            return {
                meetings: [],
            };
        }
    } catch (error) {
        console.error(error);
        return {
            error: error.message,
        };
    }


}

async function init() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

init();