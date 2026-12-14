// Quick start and API reference. Based on Dan's pages (kairos-memory.github.io/kairos-site), with the prose rewritten Dec 14 2026.
// Blocks: h2, h3, p (inline html: code/strong/em/a only), ul, ol, pre, table, endpoint.
export const QUICK_START = {
 "title": "Quick start",
 "lede": "Get Kairos running on your own machine, hook up an app or an agent, and save your first memory.",
 "blocks": [
  {
   "t": "h2",
   "text": "Self-host"
  },
  {
   "t": "p",
   "html": "Kairos runs on your own machine or server with Docker Compose. Before you start, you’ll need Docker with Compose, <a href=\"https://docs.astral.sh/uv/\"><code>uv</code></a> for the host CLI, and an OpenAI API key. Embeddings run in a local container, so you don’t need any other model provider."
  },
  {
   "t": "pre",
   "text": "git clone https://github.com/kairos-memory/kairos.git\ncd kairos\ncp .env.example .env"
  },
  {
   "t": "p",
   "html": "Open <code>.env</code> and fill in the three placeholders with your own values."
  },
  {
   "t": "pre",
   "text": "OPENAI_API_KEY=your-openai-api-key\nNEO4J_PASSWORD=change-me-local-password\nPOSTGRES_PASSWORD=change-me-local-postgres-password"
  },
  {
   "t": "p",
   "html": "Stick to letters, digits and <code>- . _ ~</code> in the database passwords, and make the Neo4j password at least eight characters long."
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
   "html": "The <code>mcp</code> profile starts the MCP server alongside the API. All of the ports listen on this machine only."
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
   "html": "Then check that the API is up."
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
   "html": "If you’d rather run Kairos on a domain, point the hostname at your server and set <code>KAIROS_DOMAIN</code>, <code>KAIROS_DASHBOARD_USER</code> and <code>KAIROS_DASHBOARD_PASSWORD_HASH</code> in <code>.env</code>. You can generate the hash with <code>docker run --rm -it caddy:2 caddy hash-password</code>, and it needs to stay in single quotes. Then start Kairos with <code>--profile https</code>. Caddy fetches a certificate, puts the dashboard behind a password, serves MCP at <code>/mcp</code>, and passes through data API requests that carry an API key. There’s more in the <a href=\"https://github.com/kairos-memory/kairos#deployment\">deployment guide</a>."
  },
  {
   "t": "h2",
   "text": "Get an API key"
  },
  {
   "t": "p",
   "html": "Applications and their API keys are managed from the dashboard, which you sign in to with an admin token. To create the first admin token and a sign-in link, run these from the <code>kairos</code> folder on the host."
  },
  {
   "t": "pre",
   "text": "uv run kairos admin-tokens bootstrap --name first-admin\nuv run kairos login"
  },
  {
   "t": "p",
   "html": "<code>bootstrap</code> writes the token straight to Postgres and saves it to <code>.env</code> as <code>KAIROS_ADMIN_TOKEN</code>. It never prints it. <code>login</code> prints a one-time link like <code>http://localhost:8000/dashboard/#login=…</code>. Open it within five minutes and you’ll get a 12-hour dashboard session."
  },
  {
   "t": "p",
   "html": "Then, in the dashboard:"
  },
  {
   "t": "ol",
   "items": [
    "Go to the <strong>Dashboard</strong> tab, click <strong>Create application</strong> and give it a name.",
    "Select the new application and click <strong>Create API key</strong>.",
    "Copy the key right away, because Kairos only shows it once. Save it in your <code>.env</code>:"
   ]
  },
  {
   "t": "pre",
   "text": "KAIROS_API_KEY=YOUR_API_KEY"
  },
  {
   "t": "p",
   "html": "API keys start with <code>kairos_</code>. A key can read and write every graph its application owns, so keep it on your backend and check your own users’ permissions there."
  },
  {
   "t": "h2",
   "text": "SDK setup"
  },
  {
   "t": "p",
   "html": "The Python SDK is an async client for the Kairos API. It needs Python 3.13 or later. It isn’t on PyPI yet, so install it from GitHub."
  },
  {
   "t": "pre",
   "text": "uv add \"kairos-sdk @ git+https://github.com/kairos-memory/kairos#subdirectory=sdk\"\n# or\npip install \"kairos-sdk @ git+https://github.com/kairos-memory/kairos#subdirectory=sdk\""
  },
  {
   "t": "p",
   "html": "Here’s a short script that creates a graph for a user, saves a memory to it and then searches it."
  },
  {
   "t": "pre",
   "text": "import asyncio\nimport os\n\nfrom kairos_sdk import AsyncKairos\n\n\nasync def main():\n    async with AsyncKairos(api_key=os.environ[\"KAIROS_API_KEY\"]) as client:\n        graph = await client.users.create(user_id=\"alice\", name=\"Alice\")\n\n        await client.episodes.create(\n            graph_id=graph.id,\n            name=\"Team update\",\n            content=\"Alice joined Acme as a data engineer in Vancouver.\",\n            type=\"text\",\n            source_description=\"slack\",\n        )\n\n        results = await client.search(\"Where does Alice work?\", graph_ids=[graph.id])\n        for fact in results.facts:\n            print(fact.fact, fact.valid_at, fact.invalid_at)\n\n\nasyncio.run(main())"
  },
  {
   "t": "p",
   "html": "The SDK doesn’t read <code>.env</code> on its own, so load it when you run the script."
  },
  {
   "t": "pre",
   "text": "uv run --env-file .env python first_steps.py"
  },
  {
   "t": "ul",
   "items": [
    "Calling <code>users.create</code> again with the same <code>user_id</code> gives you the same graph back.",
    "<code>episodes.create</code> waits while Kairos pulls the entities and facts out of the memory, then returns the memory’s ID and status.",
    "<code>client.get_context(query, graph_ids=[...])</code> gives you a block of dated facts you can drop straight into your model’s prompt.",
    "By default the client talks to <code>http://localhost:8000</code>. Pass <code>base_url</code> or set <code>KAIROS_BASE_URL</code> to point it somewhere else. It doesn’t retry failed calls."
   ]
  },
  {
   "t": "h2",
   "text": "MCP setup"
  },
  {
   "t": "p",
   "html": "The Kairos MCP server gives AI agents a memory they can share. It runs next to the API using the Streamable HTTP transport, and each developer’s client sends that developer’s own API key."
  },
  {
   "t": "p",
   "html": "MCP keys come from a developer invite, which ties each key to one developer and to the graphs they’re allowed to use."
  },
  {
   "t": "ol",
   "items": [
    "The operator opens <strong>Developers</strong> in the dashboard, clicks <strong>Invite developer</strong>, picks any shared graphs the developer should get, and sends them the link. The link expires after 24 hours.",
    "The developer opens the link and clicks <strong>Claim invite</strong>. Kairos creates their work graph and shows their API key once, along with the MCP endpoint (<code>http://localhost:8001/mcp</code> on a local install)."
   ]
  },
  {
   "t": "p",
   "html": "Then add the server to Claude Code with that key."
  },
  {
   "t": "pre",
   "text": "claude mcp add --transport http kairos http://localhost:8001/mcp \\\n  --header \"Authorization: Bearer <your API key>\""
  },
  {
   "t": "p",
   "html": "Other MCP clients work the same way. Use the Streamable HTTP transport (some clients just call it “HTTP”), the endpoint, and an <code>Authorization</code> header. Keep the key to yourself, since anyone who has it can act as you."
  },
  {
   "t": "p",
   "html": "Once it’s connected, your agent gets three tools."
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
   "html": "Grants only apply to MCP. If you create an application API key with <strong>Create API key</strong> in the dashboard, the MCP server won’t accept it until an operator ties it to a developer under <strong>Manage access</strong>. Over the HTTP API, any key can reach every graph its application owns."
  },
  {
   "t": "h3",
   "text": "Optional: the Kairos skills"
  },
  {
   "t": "p",
   "html": "The <code>kairos-memory</code> plugin adds two skills to Claude Code. <code>kairos-memory</code> tells your agent when to search memory and when to save to it, and <code>setup-kairos</code> sets up a project to use it."
  },
  {
   "t": "pre",
   "text": "claude plugin marketplace add kairos-memory/kairos\nclaude plugin install kairos-memory@kairos"
  },
  {
   "t": "h2",
   "text": "Your first memory"
  },
  {
   "t": "p",
   "html": "Once the MCP server is connected, saving a memory takes one sentence. In Claude Code, tell your agent something worth remembering."
  },
  {
   "t": "pre",
   "text": "> Remember that Alice joined Acme as a data engineer in Vancouver.\n\n  kairos - add_memory (MCP)\n    content: \"Alice joined Acme as a data engineer in Vancouver.\"\n    graph_id: \"<your work graph>\"\n    entry_type: \"knowledge\"\n  ⎿ {\"graph_id\": \"<your work graph>\", \"name\": \"<your name> 2026-12-10T16:02:11Z\", \"status\": \"scheduled\", \"failed_memories\": []}"
  },
  {
   "t": "p",
   "html": "<code>add_memory</code> comes back right away with <code>status: \"scheduled\"</code>, and Kairos extracts the entities and facts in the background. If a save fails, you’ll see it under <code>failed_memories</code> in the next tool result."
  },
  {
   "t": "p",
   "html": "Later on, tell it what changed."
  },
  {
   "t": "pre",
   "text": "> Remember that Alice moved to Acme's Berlin office."
  },
  {
   "t": "p",
   "html": "Then ask about it."
  },
  {
   "t": "pre",
   "text": "> Where does Alice work?\n\n  kairos - search_memory (MCP)\n    query: \"Where does Alice work?\"\n  ⎿ facts:\n      \"Alice works at Acme's Berlin office.\"       valid_at 2026-12-11  invalid_at null\n      \"Alice works at Acme in Vancouver.\"          valid_at 2026-12-10  invalid_at 2026-12-11\n\n  Alice works at Acme's Berlin office. She was previously based in Vancouver."
  },
  {
   "t": "p",
   "html": "Kairos doesn’t delete the Vancouver fact. It records when that fact stopped being true in <code>invalid_at</code>, so your agent can answer both “where does Alice work?” and “where did she work before?”. The exact wording and dates above are only an example. Kairos phrases each fact itself and dates it from when you saved it."
  },
  {
   "t": "p",
   "html": "To do the same thing from your own code, use the SDK from the previous step or the <a href=\"#api\">HTTP API</a>."
  }
 ]
}

export const API = {
 "title": "API",
 "lede": "The HTTP API behind Kairos. It covers graphs, memories and search, and both the Python SDK and the MCP server are built on it.",
 "blocks": [
  {
   "t": "h2",
   "text": "Overview"
  },
  {
   "t": "p",
   "html": "The Kairos API sends and receives JSON over HTTP. On a local install every route lives under <code>http://localhost:8000</code>. The examples on this page use that address and expect your key in <code>$KAIROS_API_KEY</code>."
  },
  {
   "t": "p",
   "html": "If you’ve deployed over HTTPS, the graph, user, memory and search routes below also respond at <code>https://&lt;KAIROS_DOMAIN></code> for requests that include an API key. <code>/health</code>, the interactive docs and the management routes are still only reachable from the host."
  },
  {
   "t": "p",
   "html": "The examples follow one end user, Alice. She joins Acme in Vancouver and later moves to the Berlin office, and search returns both facts along with when each one was true."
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
   "html": "The running API also serves its full reference, including the routes this page skips, at <code>http://localhost:8000/docs</code> (Swagger), <code>/redoc</code> and <code>/openapi.json</code>."
  },
  {
   "t": "h2",
   "text": "Authentication"
  },
  {
   "t": "p",
   "html": "Kairos uses two kinds of credentials, and each route only accepts one of them."
  },
  {
   "t": "ul",
   "items": [
    "<strong>Application API keys</strong> start with <code>kairos_</code> and are used for the graph, memory and search routes. A key can reach every graph its application owns, so it’s up to your backend to handle your users’ permissions.",
    "<strong>Admin tokens</strong> start with <code>kairos_admin_</code> and are used for the management routes (applications, API keys and admin tokens). They have full access to every application, so give each operator their own."
   ]
  },
  {
   "t": "p",
   "html": "Either one is sent as a Bearer token."
  },
  {
   "t": "pre",
   "text": "curl http://localhost:8000/v1/graphs \\\n  -H \"Authorization: Bearer $KAIROS_API_KEY\""
  },
  {
   "t": "p",
   "html": "If the credential is missing, invalid or revoked, you’ll get a <code>401</code> with a <code>WWW-Authenticate: Bearer</code> header."
  },
  {
   "t": "pre",
   "text": "{\"detail\": \"Invalid API key\"}"
  },
  {
   "t": "p",
   "html": "Management routes don’t accept application keys, and graph routes don’t accept admin tokens. A graph that doesn’t exist and a graph owned by another application both return <code>404</code>, so a key can’t be used to find other applications’ graphs."
  },
  {
   "t": "h3",
   "text": "Management routes"
  },
  {
   "t": "p",
   "html": "These all take an admin token. You usually won’t call them yourself, because the dashboard does it for you."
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
   "html": "The first admin token comes from the host CLI. It writes the token straight to Postgres and saves it in <code>.env</code>."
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
   "html": "A graph is where memories live. A <strong>user graph</strong> belongs to one end user of your application, and a <strong>shared graph</strong> holds knowledge that many users read. Hold on to the <code>id</code> it returns, since memory and search calls need it."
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
   "html": "The first call returns <code>201 Created</code>. After that, calls with the same <code>user_id</code> return <code>200</code> and the same graph, which keeps its original <code>name</code>."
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
   "html": "The <code>Idempotency-Key</code> header is required. If you send the same key and body again within 24 hours, you get the saved response back. A different body with the same key, or a name that’s already taken, returns <code>409</code>."
  },
  {
   "t": "endpoint",
   "method": "GET",
   "path": "/v1/graphs",
   "desc": "List the application's graphs"
  },
  {
   "t": "p",
   "html": "Returns every graph the key’s application owns, oldest first. Each one has the same four fields as above."
  },
  {
   "t": "endpoint",
   "method": "GET",
   "path": "/v1/graphs/{graph_id}",
   "desc": "Read one graph"
  },
  {
   "t": "p",
   "html": "Returns one graph’s <code>id</code>, <code>kind</code>, <code>name</code> and <code>created_at</code>. If the application doesn’t own the graph, you’ll get a <code>404</code>."
  },
  {
   "t": "h3",
   "text": "Ingestion config"
  },
  {
   "t": "p",
   "html": "Each graph can store a config that shapes extraction. It can define custom entity and edge types, which edges can connect which entities, entity types to skip, and free-text <code>instructions</code>."
  },
  {
   "t": "ul",
   "items": [
    "<code>GET /v1/graphs/{graph_id}/ingestion-config</code> returns the config, or an empty one if nothing is set.",
    "<code>PATCH /v1/graphs/{graph_id}/ingestion-config</code> merges a partial config into the stored one.",
    "<code>DELETE /v1/graphs/{graph_id}/ingestion-config</code> clears it.",
    "<code>POST /v1/graphs/{graph_id}/ingestion-config/auto</code> looks at the graph’s recent memories and suggests a config. It tests the suggestion against the current config before saving it."
   ]
  },
  {
   "t": "p",
   "html": "We recommend types without custom fields, with clear descriptions and <code>instructions</code>. In our tests, custom fields increased input tokens per memory by about 1.6–1.8× without improving recall."
  },
  {
   "t": "h2",
   "text": "Memories"
  },
  {
   "t": "p",
   "html": "A memory is a single piece of source content: some text, some JSON or a conversation message. The API calls it an <em>episode</em>, which is why its routes end in <code>/episodes</code>. Kairos stores the source in Postgres, then pulls its entities and facts into the graph."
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
   "html": "The request waits until extraction finishes, then returns <code>201 Created</code> with the memory’s <code>id</code> and <code>status</code>. A JSON array is saved as one memory, not as a batch."
  },
  {
   "t": "p",
   "html": "The <code>Idempotency-Key</code> header is required and has to be 1–255 characters. If you repeat the same key and body within 24 hours, you get <code>200</code> with the saved result and nothing is extracted again. Reusing the key with a different body returns <code>409</code>."
  },
  {
   "t": "p",
   "html": "Alice’s move is a second memory, with its own key and a later <code>reference_time</code>."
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
   "html": "Memories come back newest first, without their content. <code>limit</code> can be 1–100 and defaults to 20. If there are more, the response sets <code>last_episode_created_at</code> and <code>last_episode_id</code>, and you send both back as query parameters to get the next page. On the last page they’re <code>null</code>."
  },
  {
   "t": "endpoint",
   "method": "GET",
   "path": "/v1/graphs/{graph_id}/episodes/{episode_id}",
   "desc": "Read one memory"
  },
  {
   "t": "p",
   "html": "Returns the memory along with its content: <code>id</code>, <code>graph_id</code>, <code>name</code>, <code>content</code>, <code>type</code>, <code>source_description</code>, <code>reference_time</code>, <code>created_at</code>, <code>status</code> (<code>pending</code>, <code>succeeded</code>, <code>failed</code> or <code>deleted</code>), and <code>status_detail</code>, which explains what went wrong if extraction failed."
  },
  {
   "t": "endpoint",
   "method": "DELETE",
   "path": "/v1/graphs/{graph_id}/episodes/{episode_id}",
   "desc": "Remove a memory from the graph"
  },
  {
   "t": "p",
   "html": "Removes the facts and entities that only this memory supports, and returns <code>204 No Content</code>. You can still read the source afterwards, with its status set to <code>deleted</code>."
  },
  {
   "t": "p",
   "html": "If a memory failed to extract, you can try it again with <code>POST /v1/graphs/{graph_id}/episodes/{episode_id}/retry</code>. A <code>pending</code> memory gets recovered, a <code>failed</code> one is ingested again, and a <code>succeeded</code> one is returned as it is."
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
   "html": "The response always includes <code>facts</code>, <code>entities</code> and <code>episodes</code> lists, filled in for whichever scopes you asked for. Each fact lists the memories it came from (<code>episode_ids</code>) and carries four timestamps."
  },
  {
   "t": "ul",
   "items": [
    "<code>valid_at</code> and <code>invalid_at</code> say when the fact became true in the world and when it stopped being true.",
    "<code>created_at</code> and <code>expired_at</code> say when Kairos recorded the fact and when it retired it."
   ]
  },
  {
   "t": "p",
   "html": "Facts that have been superseded still show up in results, like Alice’s Vancouver job above, so check the time fields before you treat a fact as current. A <code>score</code> only ranks results within a single response. A fact marked <code>context: true</code> was included because it sits close to a top fact. Context facts come after the ranked ones and don’t count toward <code>limit</code>."
  },
  {
   "t": "h3",
   "text": "Presets"
  },
  {
   "t": "ul",
   "items": [
    "<code>fast</code> combines BM25 keyword search and vector similarity using reciprocal rank fusion.",
    "<code>balanced</code> (the default) is <code>fast</code> plus context facts, meaning up to five facts within two hops of each graph’s top fact.",
    "<code>accurate</code> also adds breadth-first graph traversal and a cross-encoder that reranks the facts."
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
   "html": "Takes the same <code>query</code>, <code>graph_ids</code> and <code>preset</code>, except that <code>limit</code> defaults to 15 here and there’s no <code>scopes</code>. It returns <code>{\"context\": \"...\"}</code>, a single block of dated facts plus verbatim excerpts from the top source memories, which you can put straight into your model’s prompt."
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
   "html": "Errors come back as JSON with a <code>detail</code> field, which is usually a sentence."
  },
  {
   "t": "pre",
   "text": "{\"detail\": \"Graph not found\"}"
  },
  {
   "t": "p",
   "html": "Validation errors return <code>422</code> and list each problem instead."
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
   "html": "If saving a memory fails after its source has been stored, the error also includes the memory’s <code>episode_id</code> and its last known <code>status</code>."
  },
  {
   "t": "pre",
   "text": "{\"detail\": \"...\", \"episode_id\": \"c41f0a2e-7b9d-4c63-8e15-0d6a2b7f9e38\", \"status\": \"failed\"}"
  },
  {
   "t": "p",
   "html": "Fix whatever caused it, then retry the memory with <code>POST /v1/graphs/{graph_id}/episodes/{episode_id}/retry</code>. Kairos won’t retry on its own, and the API has no rate limit of its own because it saves one memory at a time."
  }
 ]
}
