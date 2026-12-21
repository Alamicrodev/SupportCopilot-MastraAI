# Support Copilot

A TypeScript customer support backend built with Mastra. A router delegates requests to billing and general support agents. The backend also includes a research agent, policy retrieval, order lookup, and a refund escalation workflow.

## Getting started

From the project root, install the backend dependencies.

```sh
cd backend
npm install
```

Create a `.env` file in `backend` with your configuration.

```dotenv
DATABASE_URL=postgresql://user:password@localhost:5432/support_copilot
AGENT_MODEL=google/gemini-2.5-flash
GOOGLE_GENERATIVE_AI_API_KEY=your_google_api_key
```

Use PostgreSQL with vector support enabled for the vector stores. Choose a model available to your configured provider. Keep credentials out of version control.

## Run locally

From `backend`, start Mastra Studio.

```sh
npx mastra dev
```

Index the policy document for retrieval.

```sh
npx tsx --env-file=.env src/mastra/rag/index-docs.ts
```

Run the example agent conversation or manually start the refund workflow.

```sh
npx tsx --env-file=.env src/run.ts
npx tsx --env-file=.env src/run-workflow.ts
```

The `src/resume-workflow.ts` script demonstrates resuming a paused workflow. Review its run ID and input before running it.

## Project layout

- `backend/src/mastra/index.ts` registers agents, workflows, storage, observability, and the MCP server.
- `backend/src/mastra/agents/` contains the router and specialist agents.
- `backend/src/mastra/tools/` contains order lookup, policy search, and escalation tools.
- `backend/src/mastra/data/` contains sample orders and the policy document.
- `backend/src/mastra/rag/` contains document ingestion and indexing.
- `backend/src/mastra/workflows/` contains the refund escalation workflow.
- `backend/src/mastra/mcp/` exposes support tools and the billing agent through MCP.

Agent memory uses thread and resource IDs to retain conversation context.
