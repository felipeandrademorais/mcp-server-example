# MCP Server Example: Google Calendar Integration

[![CI](https://github.com/felipeandrademorais/mcp-server-example/actions/workflows/ci.yml/badge.svg)](https://github.com/felipeandrademorais/mcp-server-example/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-ESM-3178C6.svg)](https://www.typescriptlang.org/)
[![MCP SDK](https://img.shields.io/badge/MCP%20SDK-1.21-6f42c1.svg)](https://modelcontextprotocol.io/)

A minimal, working **Model Context Protocol (MCP)** stdio server written in TypeScript that exposes Google Calendar events to MCP-compatible AI clients (such as Cursor and Claude Desktop) via a Zod-validated `getMyCalendarDataByDate` tool. Includes presentation slides ([`Apresentação.pdf`](Apresenta%C3%A7%C3%A3o.pdf)) from a technical talk on building MCP servers.

---

## Architecture

```mermaid
sequenceDiagram
    autonumber
    actor User as Developer / AI User
    participant Client as MCP Client (Cursor / Claude Desktop)
    participant Server as mcp-server-example (StdioServerTransport)
    participant Zod as Zod Schema & Date Utils
    participant GCal as Google Calendar API v3

    User->>Client: "What meetings do I have on 2025-11-12?"
    Client->>Server: JSON-RPC tool call: getMyCalendarDataByDate({ date })
    Server->>Zod: Validate date string & compute 24h UTC window
    Server->>GCal: events.list(calendarId, timeMin, timeMax, singleEvents=true)
    GCal-->>Server: Calendar events list
    Server-->>Client: Structured JSON ({ meetings: [...] })
    Client-->>User: Formatted daily schedule
```

---

## Key Capabilities

- **MCP Stdio Server:** Implements `McpServer` + `StdioServerTransport` using `@modelcontextprotocol/sdk`.
- **Strict Input Validation:** Validates date parameters via Zod (`dateInputSchema`) before hitting external APIs.
- **24-Hour UTC Windowing:** Computes deterministic day boundaries (`00:00:00.000Z` to next day `00:00:00.000Z`) and requests expanded single events ordered by `startTime` (up to 10 results).
- **Zero-Dependency Unit Tests:** Pure date-range, validation, and formatting utilities tested via Node's native test runner (`node --test`).

---

## Prerequisites

- **Node.js 24+** (or Node.js 20+ when running via `npx tsx`)
- A Google Cloud project with **Google Calendar API** enabled and an API key
- A target Google **Calendar ID** (e.g., your Google account email for a public/shared calendar)

---

## Quick Start

```bash
# 1. Clone and install dependencies
git clone https://github.com/felipeandrademorais/mcp-server-example.git
cd mcp-server-example
npm install

# 2. Configure environment variables
cp .env.example .env
```

Set the variables in `.env`:

```env
GOOGLE_PUBLIC_API_KEY=your_google_api_key
CALENDAR_ID=your_calendar_id
```

Run locally:

```bash
npm start      # Run MCP stdio server via tsx
npm run dev    # Run in watch mode
npm test       # Run unit tests
```

---

## Connecting to Cursor / MCP Clients

Add the server to your MCP client configuration (for example, `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "mcp-server-example": {
      "command": "npx",
      "args": ["tsx", "/absolute/path/to/mcp-server-example/index.ts"],
      "env": {
        "GOOGLE_PUBLIC_API_KEY": "your_google_api_key",
        "CALENDAR_ID": "your_calendar_id"
      }
    }
  }
}
```

---

## Exposed Tool Contract

### `getMyCalendarDataByDate`

- **Input:** `{ "date": "2025-11-12" }` (any date string accepted by `Date.parse()`)
- **Success Response:**

```json
{
  "meetings": [
    "Architecture Sync at 2025-11-12T10:00:00-03:00",
    "Product Review at 2025-11-12T14:30:00-03:00"
  ]
}
```

- **Empty Day Response:** `{ "meetings": [] }`
- **Error Response:** `{ "error": "<error message>" }`

---

## Project Structure

```text
mcp-server-example/
├── .github/workflows/ci.yml   # GitHub Actions CI running unit tests on Node 24
├── index.ts                   # MCP server registration & Google Calendar integration
├── calendar.ts                # Zod schema, UTC range builder & event formatter
├── calendar.test.ts           # Native Node unit tests
├── Apresentação.pdf           # Talk slides on building MCP servers
├── .env.example               # Environment variables template
└── package.json               # Dependencies and scripts
```

---

## License

ISC
