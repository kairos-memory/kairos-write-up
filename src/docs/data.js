// Quick start and API reference. Content copied from Dan's site (kairos-memory.github.io/kairos-site), Dec 12 2026.
// Blocks: h2, h3, p (inline html: code/strong/em/a only), ul, ol, pre, table, endpoint.
export const QUICK_START = {
 "title": "Quick start",
 "lede": "Install Kairos on your own host, connect an application or an agent, and save a first memory.",
 "blocks": [
  {
   "t": "h2",
   "text": "Self-host"
  },
  {
   "t": "p",
   "html": "Kairos runs on your own machine or server with Docker Compose. You need Docker with Compose, <a href=\"https://docs.astral.sh/uv/\"><code>uv</code></a> for the host CLI, and an OpenAI API key. Embeddings run in a local container, so no other model provider is needed."
  },
  {
   "t": "pre",
   "text": "git clone https://github.com/kairos-memory/kairos.git\ncd kairos\ncp .env.example .env"
  },
  {
   "t": "p",
   "html": "In <code>.env</code>, replace the three placeholders with your own values:"
  },
  {
   "t": "pre",
   "text": "OPENAI_API_KEY=your-openai-api-key\nNEO4J_PASSWORD=change-me-local-password\nPOSTGRES_PASSWORD=change-me-local-postgres-password"
  },
  {
   "t": "p",
   "html": "Database passwords may contain only letters, digits, and <code>- . _ ~</code>, and the Neo4j password must be at least eight characters."
  },
  {
   "t": "h3",
   "text": "Start Kairos"
  },
  {
   "t": "pre",
   "text": "docker compose --profile mcp up -d --build --wait"
  },
  {
   "t": "p",
   "html": "The <code>mcp</code> profile starts the MCP server alongside the API. Every port listens on this machine only:"
  },
  {
   "t": "table",
   "head": [
    "Service",
    "Address",
    "What it does"
   ],
   "rows": [
    [
     "API and dashboard",
     "<code>http://localhost:8000</code>",
     "The HTTP API; the dashboard is at <code>/dashboard/</code>"
    ],
    [
     "MCP server",
     "<code>http://localhost:8001/mcp</code>",
     "Memory tools for AI agents"
    ],
    [
     "Postgres",
     "<code>127.0.0.1:15432</code>",
     "Applications, keys, and every memory's source content"
    ],
    [
     "Neo4j",
     "<code>127.0.0.1:17474</code>, <code>17687</code>",
     "The knowledge graphs (Browser and Bolt)"
    ],
    [
     "Embeddings",
     "<code>127.0.0.1:18080</code>",
     "A local <code>BAAI/bge-base-en-v1.5</code> model"
    ]
   ]
  },
  {
   "t": "p",
   "html": "Check that the API is up:"
  },
  {
   "t": "pre",
   "text": "curl http://localhost:8000/health"
  },
  {
   "t": "pre",
   "text": "{\"status\": \"ok\"}"
  },
  {
   "t": "h3",
   "text": "Serve it over HTTPS"
  },
  {
   "t": "p",
   "html": "To run Kairos on a domain instead, point the hostname at the server, set <code>KAIROS_DOMAIN</code>, <code>KAIROS_DASHBOARD_USER</code>, and <code>KAIROS_DASHBOARD_PASSWORD_HASH</code> in <code>.env</code> (generate the hash with <code>docker run --rm -it caddy:2 caddy hash-password</code> and keep it in single quotes), and start with <code>--profile https</code>. Caddy gets a certificate and serves the dashboard behind a password, MCP at <code>/mcp</code>, and the data API for requests that carry an API key. The <a href=\"https://github.com/kairos-memory/kairos#deployment\">deployment guide</a> has the details."
  },
  {
   "t": "h2",
   "text": "Get an API Key"
  },
  {
   "t": "p",
   "html": "An operator manages applications and their API keys from the dashboard, signed in with an admin token. Create the first admin token and a sign-in link from the <code>kairos</code> folder on the host:"
  },
  {
   "t": "pre",
   "text": "uv run kairos admin-tokens bootstrap --name first-admin\nuv run kairos login"
  },
  {
   "t": "p",
   "html": "<code>bootstrap</code> writes the token straight to Postgres and saves it in <code>.env</code> as <code>KAIROS_ADMIN_TOKEN</code> without printing it. <code>login</code> prints a single-use link such as <code>http://localhost:8000/dashboard/#login=…</code>. Open it within five minutes to start a 12-hour dashboard session."
  },
  {
   "t": "p",
   "html": "In the dashboard:"
  },
  {
   "t": "ol",
   "items": [
    "On the <strong>Dashboard</strong> tab, choose <strong>Create application</strong>, give it a name, and create it.",
    "Select the application and choose <strong>Create API key</strong>.",
    "Copy the key now: Kairos shows it only once. Save it in your <code>.env</code>:"
   ]
  },
  {
   "t": "pre",
   "text": "KAIROS_API_KEY=YOUR_API_KEY"
  },
  {
   "t": "p",
   "html": "API keys start with <code>kairos_</code>. A key can read and write every graph its application owns, so keep it on your backend and enforce your own end users' permissions there."
  },
  {
   "t": "h2",
   "text": "SDK Setup"
  },
  {
   "t": "p",
   "html": "The Python SDK is an async client for the Kairos API. It needs Python 3.13 or later and is not on PyPI yet, so install it from GitHub:"
  },
  {
   "t": "pre",
   "text": "uv add \"kairos-sdk @ git+https://github.com/kairos-memory/kairos#subdirectory=sdk\"\n# or\npip install \"kairos-sdk @ git+https://github.com/kairos-memory/kairos#subdirectory=sdk\""
  },
  {
   "t": "p",
   "html": "Create a graph for a user, save a memory to it, and search it:"
  },
  {
   "t": "pre",
   "text": "import asyncio\nimport os\n\nfrom kairos_sdk import AsyncKairos\n\n\nasync def main():\n    async with AsyncKairos(api_key=os.environ[\"KAIROS_API_KEY\"]) as client:\n        graph = await client.users.create(user_id=\"alice\", name=\"Alice\")\n\n        await client.episodes.create(\n            graph_id=graph.id,\n            name=\"Team update\",\n            content=\"Alice joined Acme as a data engineer in Vancouver.\",\n            type=\"text\",\n            source_description=\"slack\",\n        )\n\n        results = await client.search(\"Where does Alice work?\", graph_ids=[graph.id])\n        for fact in results.facts:\n            print(fact.fact, fact.valid_at, fact.invalid_at)\n\n\nasyncio.run(main())"
  },
  {
   "t": "p",
   "html": "The SDK does not read <code>.env</code> itself, so load it when you run the script:"
  },
  {
   "t": "pre",
   "text": "uv run --env-file .env python first_steps.py"
  },
  {
   "t": "ul",
   "items": [
    "<code>users.create</code> returns the same graph each time it is called with the same <code>user_id</code>.",
    "<code>episodes.create</code> waits while Kairos extracts the memory's entities and facts, then returns its ID and status.",
    "<code>client.get_context(query, graph_ids=[...])</code> returns a ready-to-paste block of dated facts for your model's prompt.",
    "The client talks to <code>http://localhost:8000</code> unless you pass <code>base_url</code> or set <code>KAIROS_BASE_URL</code>. It does not retry failed calls."
   ]
  },
  {
   "t": "h2",
   "text": "MCP Setup"
  },
  {
   "t": "p",
   "html": "The Kairos MCP server gives AI agents a shared memory. It runs next to the API over the Streamable HTTP transport, and each developer's client sends that developer's own API key."
  },
  {
   "t": "p",
   "html": "MCP keys come from a developer invite, which ties the key to one developer and the graphs they may use:"
  },
  {
   "t": "ol",
   "items": [
    "The operator opens <strong>Developers</strong> in the dashboard, chooses <strong>Invite developer</strong>, picks any shared graphs to grant, and sends the link. It expires after 24 hours.",
    "The developer opens the link and chooses <strong>Claim invite</strong>. Kairos creates their work graph and shows their API key once, with the MCP endpoint: <code>http://localhost:8001/mcp</code> on a local install."
   ]
  },
  {
   "t": "p",
   "html": "Add the server to Claude Code with that key:"
  },
  {
   "t": "pre",
   "text": "claude mcp add --transport http kairos http://localhost:8001/mcp \\\n  --header \"Authorization: Bearer <your API key>\""
  },
  {
   "t": "p",
   "html": "Any other MCP client works the same way: the Streamable HTTP (or \"HTTP\") transport, the endpoint, and the <code>Authorization</code> header. Keep the key private: anyone holding it acts as you."
  },
  {
   "t": "p",
   "html": "Your agent then has three tools:"
  },
  {
   "t": "table",
   "head": [
    "Tool",
    "What it does"
   ],
   "rows": [
    [
     "<code>list_graphs()</code>",
     "Lists the graphs you can read, which of them you can write, and your name"
    ],
    [
     "<code>search_memory(query, graph_ids?, limit?, preset?)</code>",
     "Searches your readable graphs, up to 20 at once"
    ],
    [
     "<code>add_memory(content, graph_id, entry_type)</code>",
     "Saves to a graph you can write, in the background. <code>entry_type</code> is <code>report</code> for your own work, in the first person, or <code>knowledge</code> for decisions and conventions"
    ]
   ]
  },
  {
   "t": "p",
   "html": "Grants only limit MCP. An application API key from the dashboard's <strong>Create API key</strong> is refused by the MCP server until an operator binds it to a developer under <strong>Manage access</strong>, and over the HTTP API any key reaches every graph its application owns."
  },
  {
   "t": "h3",
   "text": "Optional: the Kairos skills"
  },
  {
   "t": "p",
   "html": "The <code>kairos-memory</code> plugin adds two skills to Claude Code: <code>kairos-memory</code> tells your agent when to search and save memory, and <code>setup-kairos</code> sets up a project to use it."
  },
  {
   "t": "pre",
   "text": "claude plugin marketplace add kairos-memory/kairos\nclaude plugin install kairos-memory@kairos"
  },
  {
   "t": "h2",
   "text": "Your First Memory"
  },
  {
   "t": "p",
   "html": "With the MCP server connected, saving a memory is one sentence to your agent. In Claude Code, tell it something worth keeping:"
  },
  {
   "t": "pre",
   "text": "> Remember that Alice joined Acme as a data engineer in Vancouver.\n\n  kairos - add_memory (MCP)\n    content: \"Alice joined Acme as a data engineer in Vancouver.\"\n    graph_id: \"<your work graph>\"\n    entry_type: \"knowledge\"\n  ⎿ {\"graph_id\": \"<your work graph>\", \"name\": \"<your name> 2026-12-10T16:02:11Z\", \"status\": \"scheduled\", \"failed_memories\": []}"
  },
  {
   "t": "p",
   "html": "<code>add_memory</code> returns at once with <code>status: \"scheduled\"</code> while Kairos extracts the memory's entities and facts in the background. If a save fails, the next tool result lists it under <code>failed_memories</code>."
  },
  {
   "t": "p",
   "html": "Later, tell it the news:"
  },
  {
   "t": "pre",
   "text": "> Remember that Alice moved to Acme's Berlin office."
  },
  {
   "t": "p",
   "html": "Then ask:"
  },
  {
   "t": "pre",
   "text": "> Where does Alice work?\n\n  kairos - search_memory (MCP)\n    query: \"Where does Alice work?\"\n  ⎿ facts:\n      \"Alice works at Acme's Berlin office.\"       valid_at 2026-12-11  invalid_at null\n      \"Alice works at Acme in Vancouver.\"          valid_at 2026-12-10  invalid_at 2026-12-11\n\n  Alice works at Acme's Berlin office. She was previously based in Vancouver."
  },
  {
   "t": "p",
   "html": "The Vancouver fact is not deleted: Kairos marks when it stopped being true with <code>invalid_at</code>, so your agent can answer both \"where does Alice work?\" and \"where did she work before?\". The exact sentences and dates above are an illustration; Kairos words each fact itself and dates it from when you saved it."
  },
  {
   "t": "p",
   "html": "To do the same from your own code, use the SDK from the previous step or the <a href=\"#api\">HTTP API</a>."
  }
 ]
}

export const API = {
 "title": "API",
 "lede": "An HTTP API for graphs, memories and search. The Python SDK and the MCP server are built on it.",
 "blocks": [
  {
   "t": "h2",
   "text": "Overview"
  },
  {
   "t": "p",
   "html": "The Kairos API speaks JSON over HTTP. On a local install every route is under <code>http://localhost:8000</code>, and the examples on this page use that address with your key in <code>$KAIROS_API_KEY</code>."
  },
  {
   "t": "p",
   "html": "On an HTTPS deployment, the graph, user, memory, and search routes below also answer at <code>https://&lt;KAIROS_DOMAIN></code> for requests that send an API key. <code>/health</code>, the interactive docs, and the management routes stay reachable only on the host."
  },
  {
   "t": "p",
   "html": "The running example follows one end user, Alice: she joins Acme in Vancouver, later moves to the Berlin office, and search shows both facts with the dates each was true."
  },
  {
   "t": "table",
   "head": [
    "Method",
    "Path",
    "What it does"
   ],
   "rows": [
    [
     "<code>POST</code>",
     "<code>/v1/users</code>",
     "Get or create a user's graph"
    ],
    [
     "<code>POST</code>",
     "<code>/v1/graphs</code>",
     "Create a shared graph"
    ],
    [
     "<code>GET</code>",
     "<code>/v1/graphs</code>",
     "List the application's graphs"
    ],
    [
     "<code>GET</code>",
     "<code>/v1/graphs/{graph_id}</code>",
     "Read one graph"
    ],
    [
     "<code>POST</code>",
     "<code>/v1/graphs/{graph_id}/episodes</code>",
     "Save a memory"
    ],
    [
     "<code>GET</code>",
     "<code>/v1/graphs/{graph_id}/episodes</code>",
     "List a graph's memories"
    ],
    [
     "<code>GET</code>",
     "<code>/v1/graphs/{graph_id}/episodes/{episode_id}</code>",
     "Read one memory"
    ],
    [
     "<code>DELETE</code>",
     "<code>/v1/graphs/{graph_id}/episodes/{episode_id}</code>",
     "Remove a memory from the graph"
    ],
    [
     "<code>POST</code>",
     "<code>/v1/search</code>",
     "Search facts, entities, and memories"
    ],
    [
     "<code>POST</code>",
     "<code>/v1/search/context</code>",
     "Get a ready-to-paste context block"
    ],
    [
     "<code>GET</code>",
     "<code>/health</code>",
     "Check that the API is up (no key needed)"
    ]
   ]
  },
  {
   "t": "p",
   "html": "The running API also serves its full reference, including the routes this page leaves out, at <code>http://localhost:8000/docs</code> (Swagger), <code>/redoc</code>, and <code>/openapi.json</code>."
  },
  {
   "t": "h2",
   "text": "Authentication"
  },
  {
   "t": "p",
   "html": "Kairos has two kinds of credential, and each route accepts only one of them."
  },
  {
   "t": "ul",
   "items": [
    "<strong>Application API keys</strong> start with <code>kairos_</code> and authenticate the graph, memory, and search routes. A key reaches every graph its application owns, so your backend is responsible for end users' permissions.",
    "<strong>Admin tokens</strong> start with <code>kairos_admin_</code> and authenticate the management routes for applications, API keys, and admin tokens. They grant full access to every application, so each operator should have their own."
   ]
  },
  {
   "t": "p",
   "html": "Send either one as a Bearer token:"
  },
  {
   "t": "pre",
   "text": "curl http://localhost:8000/v1/graphs \\\n  -H \"Authorization: Bearer $KAIROS_API_KEY\""
  },
  {
   "t": "p",
   "html": "A missing, invalid, or revoked credential returns <code>401</code> with a <code>WWW-Authenticate: Bearer</code> header:"
  },
  {
   "t": "pre",
   "text": "{\"detail\": \"Invalid API key\"}"
  },
  {
   "t": "p",
   "html": "Application keys are not accepted on management routes, and admin tokens are not accepted on graph routes. A graph that does not exist and a graph owned by another application both return <code>404</code>, so a key cannot discover other applications' graphs."
  },
  {
   "t": "h3",
   "text": "Management routes"
  },
  {
   "t": "p",
   "html": "All of these take an admin token, and the dashboard calls them for you:"
  },
  {
   "t": "ul",
   "items": [
    "<code>POST/GET /v1/applications</code> and <code>GET /v1/applications/{app_id}</code>",
    "<code>POST/GET /v1/applications/{app_id}/api-keys</code>",
    "<code>POST /v1/applications/{app_id}/api-keys/{key_id}/revoke</code>",
    "<code>POST/GET /v1/admin-tokens</code> and <code>POST /v1/admin-tokens/{token_id}/revoke</code>"
   ]
  },
  {
   "t": "p",
   "html": "The first admin token comes from the host CLI, which writes it straight to Postgres and saves it in <code>.env</code>:"
  },
  {
   "t": "pre",
   "text": "uv run kairos admin-tokens bootstrap --name first-admin"
  },
  {
   "t": "h2",
   "text": "Graphs"
  },
  {
   "t": "p",
   "html": "A graph holds memories: a <strong>user graph</strong> for one end user of your application, or a <strong>shared graph</strong> for knowledge many users read. Keep the returned <code>id</code> for memory and search calls."
  },
  {
   "t": "endpoint",
   "method": "POST",
   "path": "/v1/users",
   "desc": "Get or create the graph for one of your users"
  },
  {
   "t": "pre",
   "text": "curl -i http://localhost:8000/v1/users \\\n  -H \"Authorization: Bearer $KAIROS_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"user_id\": \"alice\", \"name\": \"Alice\"}'"
  },
  {
   "t": "pre",
   "text": "{\n  \"id\": \"8b0e4f6a-2c1d-4e3b-9a57-6d2f1c0b7e94\",\n  \"kind\": \"user\",\n  \"name\": \"Alice\",\n  \"created_at\": \"2026-12-10T16:00:04.218733Z\"\n}"
  },
  {
   "t": "table",
   "head": [
    "Field",
    "Type",
    "Required",
    "Notes"
   ],
   "rows": [
    [
     "<code>user_id</code>",
     "string",
     "yes",
     "Your own ID for the user, 1–255 characters"
    ],
    [
     "<code>name</code>",
     "string or null",
     "no",
     "A display name, 1–255 characters"
    ]
   ]
  },
  {
   "t": "p",
   "html": "The first call returns <code>201 Created</code>. Later calls with the same <code>user_id</code> return <code>200</code> and the same graph, keeping its original <code>name</code>."
  },
  {
   "t": "endpoint",
   "method": "POST",
   "path": "/v1/graphs",
   "desc": "Create a shared graph"
  },
  {
   "t": "pre",
   "text": "curl -i http://localhost:8000/v1/graphs \\\n  -H \"Authorization: Bearer $KAIROS_API_KEY\" \\\n  -H \"Idempotency-Key: acme-handbook-1\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"name\": \"Acme handbook\"}'"
  },
  {
   "t": "pre",
   "text": "{\n  \"id\": \"2d7c91b3-5e08-4f6a-b1c4-93a0e8d25f17\",\n  \"kind\": \"shared\",\n  \"name\": \"Acme handbook\",\n  \"created_at\": \"2026-12-10T16:01:37.904112Z\"\n}"
  },
  {
   "t": "table",
   "head": [
    "Field",
    "Type",
    "Required",
    "Notes"
   ],
   "rows": [
    [
     "<code>name</code>",
     "string or null",
     "no",
     "1–255 characters, unique within the application"
    ]
   ]
  },
  {
   "t": "p",
   "html": "The <code>Idempotency-Key</code> header is required. Sending the same key and body again within 24 hours returns the saved response; a different body with the same key, or a name already in use, returns <code>409</code>."
  },
  {
   "t": "endpoint",
   "method": "GET",
   "path": "/v1/graphs",
   "desc": "List the application's graphs"
  },
  {
   "t": "p",
   "html": "Returns every graph the key's application owns, oldest first, each with the same four fields as above."
  },
  {
   "t": "endpoint",
   "method": "GET",
   "path": "/v1/graphs/{graph_id}",
   "desc": "Read one graph"
  },
  {
   "t": "p",
   "html": "Returns one graph's <code>id</code>, <code>kind</code>, <code>name</code>, and <code>created_at</code>, or <code>404</code> if the application does not own it."
  },
  {
   "t": "h3",
   "text": "Ingestion config"
  },
  {
   "t": "p",
   "html": "Each graph can store a config that steers extraction: custom entity and edge types, which edges may join which entities, entity types to skip, and free-text <code>instructions</code>."
  },
  {
   "t": "ul",
   "items": [
    "<code>GET /v1/graphs/{graph_id}/ingestion-config</code> returns the config, or an empty one.",
    "<code>PATCH /v1/graphs/{graph_id}/ingestion-config</code> merges a partial config into the stored one.",
    "<code>DELETE /v1/graphs/{graph_id}/ingestion-config</code> clears it.",
    "<code>POST /v1/graphs/{graph_id}/ingestion-config/auto</code> reviews the graph's recent memories and proposes a config, tested against the current one before it is saved."
   ]
  },
  {
   "t": "p",
   "html": "Prefer types without custom fields, with clear descriptions and <code>instructions</code>: in our tests, custom fields raised input tokens per memory by about 1.6–1.8× without improving recall."
  },
  {
   "t": "h2",
   "text": "Memories"
  },
  {
   "t": "p",
   "html": "A memory is one piece of source content: text, JSON, or a conversation message. The API calls it an <em>episode</em>, so its routes end in <code>/episodes</code>. Kairos saves the source in Postgres, then extracts its entities and facts into the graph."
  },
  {
   "t": "endpoint",
   "method": "POST",
   "path": "/v1/graphs/{graph_id}/episodes",
   "desc": "Save a memory"
  },
  {
   "t": "pre",
   "text": "curl -i http://localhost:8000/v1/graphs/8b0e4f6a-2c1d-4e3b-9a57-6d2f1c0b7e94/episodes \\\n  -H \"Authorization: Bearer $KAIROS_API_KEY\" \\\n  -H \"Idempotency-Key: alice-vancouver-1\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"name\": \"Team update\", \"type\": \"text\",\n       \"content\": \"Alice joined Acme as a data engineer in Vancouver.\",\n       \"source_description\": \"slack\", \"reference_time\": \"2025-03-03T09:00:00Z\"}'"
  },
  {
   "t": "pre",
   "text": "{\"id\": \"c41f0a2e-7b9d-4c63-8e15-0d6a2b7f9e38\", \"status\": \"succeeded\"}"
  },
  {
   "t": "table",
   "head": [
    "Field",
    "Type",
    "Required",
    "Notes"
   ],
   "rows": [
    [
     "<code>name</code>",
     "string",
     "yes",
     "A short label; not blank"
    ],
    [
     "<code>content</code>",
     "string, object, or array",
     "yes",
     "A string for <code>text</code> and <code>message</code>; a non-empty object or array for <code>json</code>"
    ],
    [
     "<code>type</code>",
     "string",
     "yes",
     "<code>text</code>, <code>json</code>, or <code>message</code>"
    ],
    [
     "<code>source_description</code>",
     "string",
     "no",
     "Where the content came from; defaults to <code>\"\"</code>"
    ],
    [
     "<code>reference_time</code>",
     "ISO 8601 time",
     "no",
     "When it happened, such as a message's sent time; defaults to now. A time without an offset is read as UTC"
    ]
   ]
  },
  {
   "t": "p",
   "html": "The request waits for extraction and returns <code>201 Created</code> with the memory's <code>id</code> and <code>status</code>. A JSON array becomes one memory, not a batch."
  },
  {
   "t": "p",
   "html": "The <code>Idempotency-Key</code> header is required, 1–255 characters. Repeating the same key and body within 24 hours returns <code>200</code> with the saved result instead of extracting again; reusing the key with a different body returns <code>409</code>."
  },
  {
   "t": "p",
   "html": "Alice's move is a second memory, with its own key and a later <code>reference_time</code>:"
  },
  {
   "t": "pre",
   "text": "  -H \"Idempotency-Key: alice-berlin-1\" \\\n  -d '{\"name\": \"Team update\", \"type\": \"text\",\n       \"content\": \"Alice moved to Acme'\\''s Berlin office.\",\n       \"source_description\": \"slack\", \"reference_time\": \"2026-01-12T09:00:00Z\"}'"
  },
  {
   "t": "endpoint",
   "method": "GET",
   "path": "/v1/graphs/{graph_id}/episodes",
   "desc": "List a graph's memories"
  },
  {
   "t": "pre",
   "text": "curl \"http://localhost:8000/v1/graphs/8b0e4f6a-2c1d-4e3b-9a57-6d2f1c0b7e94/episodes?limit=20\" \\\n  -H \"Authorization: Bearer $KAIROS_API_KEY\""
  },
  {
   "t": "pre",
   "text": "{\n  \"items\": [\n    {\n      \"id\": \"e8a3d2c7-1f4b-4a90-b6d5-7c2e9f0a1b36\",\n      \"name\": \"Team update\",\n      \"type\": \"text\",\n      \"created_at\": \"2026-12-10T16:03:51.402277Z\",\n      \"reference_time\": \"2026-01-12T09:00:00Z\",\n      \"status\": \"succeeded\"\n    },\n    {\n      \"id\": \"c41f0a2e-7b9d-4c63-8e15-0d6a2b7f9e38\",\n      \"name\": \"Team update\",\n      \"type\": \"text\",\n      \"created_at\": \"2026-12-10T16:02:11.835014Z\",\n      \"reference_time\": \"2025-03-03T09:00:00Z\",\n      \"status\": \"succeeded\"\n    }\n  ],\n  \"last_episode_created_at\": null,\n  \"last_episode_id\": null\n}"
  },
  {
   "t": "p",
   "html": "Memories come newest first, without their content. <code>limit</code> is 1–100 and defaults to 20. When there are more, the response's <code>last_episode_created_at</code> and <code>last_episode_id</code> are set: send both back as query parameters for the next page. On the last page they are <code>null</code>."
  },
  {
   "t": "endpoint",
   "method": "GET",
   "path": "/v1/graphs/{graph_id}/episodes/{episode_id}",
   "desc": "Read one memory"
  },
  {
   "t": "p",
   "html": "Returns the memory with its content: <code>id</code>, <code>graph_id</code>, <code>name</code>, <code>content</code>, <code>type</code>, <code>source_description</code>, <code>reference_time</code>, <code>created_at</code>, <code>status</code> (<code>pending</code>, <code>succeeded</code>, <code>failed</code>, or <code>deleted</code>), and <code>status_detail</code>, which explains a failure."
  },
  {
   "t": "endpoint",
   "method": "DELETE",
   "path": "/v1/graphs/{graph_id}/episodes/{episode_id}",
   "desc": "Remove a memory from the graph"
  },
  {
   "t": "p",
   "html": "Removes the facts and entities only this memory supports and returns <code>204 No Content</code>. The source stays readable with status <code>deleted</code>."
  },
  {
   "t": "p",
   "html": "A memory that failed to extract can be tried again with <code>POST /v1/graphs/{graph_id}/episodes/{episode_id}/retry</code>, which recovers a <code>pending</code> one, ingests a <code>failed</code> one again, and returns a <code>succeeded</code> one as it is."
  },
  {
   "t": "h2",
   "text": "Search"
  },
  {
   "t": "endpoint",
   "method": "POST",
   "path": "/v1/search",
   "desc": "Search facts, entities, and memories"
  },
  {
   "t": "pre",
   "text": "curl -sS http://localhost:8000/v1/search \\\n  -H \"Authorization: Bearer $KAIROS_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"query\": \"Where does Alice work?\",\n       \"graph_ids\": [\"8b0e4f6a-2c1d-4e3b-9a57-6d2f1c0b7e94\"],\n       \"limit\": 5}'"
  },
  {
   "t": "pre",
   "text": "{\n  \"facts\": [\n    {\n      \"id\": \"5a9e2c14-3b7f-4d08-a6e1-f20c8d4b7a53\",\n      \"fact\": \"Alice works at Acme's Berlin office.\",\n      \"graph_id\": \"8b0e4f6a-2c1d-4e3b-9a57-6d2f1c0b7e94\",\n      \"episode_ids\": [\"e8a3d2c7-1f4b-4a90-b6d5-7c2e9f0a1b36\"],\n      \"created_at\": \"2026-12-10T16:03:58.117402Z\",\n      \"reference_time\": \"2026-01-12T09:00:00Z\",\n      \"valid_at\": \"2026-01-12T09:00:00Z\",\n      \"invalid_at\": null,\n      \"expired_at\": null,\n      \"score\": 0.0328,\n      \"context\": false\n    },\n    {\n      \"id\": \"0f6b8d21-9c3e-47a5-b2d4-6e1a7c9f3b80\",\n      \"fact\": \"Alice works at Acme as a data engineer in Vancouver.\",\n      \"graph_id\": \"8b0e4f6a-2c1d-4e3b-9a57-6d2f1c0b7e94\",\n      \"episode_ids\": [\"c41f0a2e-7b9d-4c63-8e15-0d6a2b7f9e38\"],\n      \"created_at\": \"2026-12-10T16:02:19.560871Z\",\n      \"reference_time\": \"2025-03-03T09:00:00Z\",\n      \"valid_at\": \"2025-03-03T09:00:00Z\",\n      \"invalid_at\": \"2026-01-12T09:00:00Z\",\n      \"expired_at\": \"2026-12-10T16:03:58.117402Z\",\n      \"score\": 0.0323,\n      \"context\": false\n    }\n  ],\n  \"entities\": [],\n  \"episodes\": []\n}"
  },
  {
   "t": "table",
   "head": [
    "Field",
    "Type",
    "Required",
    "Notes"
   ],
   "rows": [
    [
     "<code>query</code>",
     "string",
     "yes",
     "What to look for, in plain language"
    ],
    [
     "<code>graph_ids</code>",
     "array of IDs",
     "yes",
     "1–20 graphs the application owns"
    ],
    [
     "<code>limit</code>",
     "integer",
     "no",
     "1–50; defaults to 20"
    ],
    [
     "<code>preset</code>",
     "string",
     "no",
     "<code>fast</code>, <code>balanced</code> (the default), or <code>accurate</code>"
    ],
    [
     "<code>scopes</code>",
     "array of strings",
     "no",
     "Any of <code>facts</code>, <code>entities</code>, <code>episodes</code>; defaults to <code>[\"facts\"]</code>"
    ]
   ]
  },
  {
   "t": "p",
   "html": "The response always has <code>facts</code>, <code>entities</code>, and <code>episodes</code> lists, filled for the scopes you asked for. Each fact carries the memories it came from (<code>episode_ids</code>) and four times:"
  },
  {
   "t": "ul",
   "items": [
    "<code>valid_at</code> and <code>invalid_at</code>: when the fact became true and stopped being true in the world.",
    "<code>created_at</code> and <code>expired_at</code>: when Kairos recorded the fact and when it retired it."
   ]
  },
  {
   "t": "p",
   "html": "Superseded facts stay in results, as Alice's Vancouver job does above, so read the time fields before treating a fact as current. A <code>score</code> only ranks results within one response. A fact with <code>context: true</code> was added because it sits near a top fact: context facts come after the ranked ones and do not count toward <code>limit</code>."
  },
  {
   "t": "h3",
   "text": "Presets"
  },
  {
   "t": "ul",
   "items": [
    "<code>fast</code>: BM25 keyword search and vector similarity, combined with reciprocal rank fusion.",
    "<code>balanced</code> (the default): <code>fast</code> plus context facts, up to five facts within two hops of each graph's top fact.",
    "<code>accurate</code>: adds breadth-first graph traversal and a cross-encoder that reranks facts."
   ]
  },
  {
   "t": "endpoint",
   "method": "POST",
   "path": "/v1/search/context",
   "desc": "Get a ready-to-paste context block"
  },
  {
   "t": "p",
   "html": "Takes the same <code>query</code>, <code>graph_ids</code>, and <code>preset</code> (with <code>limit</code> defaulting to 15, and no <code>scopes</code>) and returns <code>{\"context\": \"...\"}</code>: one block of dated facts and verbatim excerpts from the top source memories, ready to place in your model's prompt:"
  },
  {
   "t": "pre",
   "text": "<FACTS>\n- [mentioned: 2024-03-01] Alice works at Acme\n- [event: 2022-01-10 | mentioned: 2022-01-15 | invalid: 2024-02-28] Alice lives in Berlin\n</FACTS>\n\n<EXCERPTS>\n[Episode date: 2024-03-01]\nAlice: I just started my new role at Acme today!\n</EXCERPTS>"
  },
  {
   "t": "h2",
   "text": "Errors"
  },
  {
   "t": "p",
   "html": "Errors return a JSON body with a <code>detail</code> field, usually a sentence:"
  },
  {
   "t": "pre",
   "text": "{\"detail\": \"Graph not found\"}"
  },
  {
   "t": "p",
   "html": "Request-validation errors return <code>422</code> and list each problem instead:"
  },
  {
   "t": "pre",
   "text": "{\"detail\": [{\"loc\": [\"body\", \"graph_ids\"], \"msg\": \"Field required\", \"type\": \"missing\"}]}"
  },
  {
   "t": "table",
   "head": [
    "Status",
    "When"
   ],
   "rows": [
    [
     "<code>401</code>",
     "A missing, invalid, or revoked key or token"
    ],
    [
     "<code>404</code>",
     "An unknown graph or memory, or one owned by another application"
    ],
    [
     "<code>409</code>",
     "An idempotency key reused with a different body, a request with that key still in progress, or a shared graph name already in use"
    ],
    [
     "<code>422</code>",
     "An invalid request body, unknown field, or malformed ID; also a memory whose extracted attributes do not match the graph's config"
    ],
    [
     "<code>502</code>",
     "The model provider or Neo4j failed, or search returned a result outside the selected graphs"
    ],
    [
     "<code>503</code>",
     "Postgres or Neo4j is unavailable"
    ]
   ]
  },
  {
   "t": "p",
   "html": "When saving a memory fails after its source is stored, the error also carries its <code>episode_id</code> and last known <code>status</code>:"
  },
  {
   "t": "pre",
   "text": "{\"detail\": \"...\", \"episode_id\": \"c41f0a2e-7b9d-4c63-8e15-0d6a2b7f9e38\", \"status\": \"failed\"}"
  },
  {
   "t": "p",
   "html": "Fix the cause, then retry the memory with <code>POST /v1/graphs/{graph_id}/episodes/{episode_id}/retry</code>. Kairos does not retry automatically, and the API has no rate limit of its own: it saves one memory at a time."
  }
 ]
}
