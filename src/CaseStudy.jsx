import Duck from './Duck.jsx'
import { Children } from 'react'
import Architecture from './figures/Architecture.jsx'
import VectorFailures from './figures/VectorFailures.jsx'
import { TeamScenario, AppLoop, ChatThread, SessionMemory, GraphFixes, TemporalMeta, CompareTable, KG, GraphKinds, VocabGraph, ConfigFig } from './figures/Diagrams.jsx'
import MissedInvalidation from './figures/MissedInvalidation.jsx'
import { BenchLocomoScatter, BenchLmeScatter, BenchLatency, BenchCost } from './figures/BenchFigs.jsx'
import './case.css'

// Marks text Claude wrote or changed (shown with the "Claude's text" toggle).
const M = ({ children }) => <span className="mine">{children}</span>

// Table of contents. "draft" marks sections that have no prose in Case Study V1 yet.
export const TOC = [
  { id: 's1', n: '1', title: 'Background: what is AI memory?' },
  { id: 's2', n: '2', title: 'Designing a memory system' },
  { id: 's3', n: '3', title: 'Existing solutions' },
  { id: 's4', n: '4', title: 'Introducing Kairos' },
  { id: 's5', n: '5', title: 'Walkthrough' },
  { id: 's6', n: '6', title: 'Benchmarking' },
  { id: 's7', n: '7', title: 'Design decisions and tradeoffs', draft: true },
  { id: 's8', n: '8', title: 'Future work', draft: true },
]

// Shows one chapter at a time (the intro sits on chapter 1), then Previous / Next links.
function Chapters({ current, children }) {
  const kids = Children.toArray(children).filter(
    (c) => c.props?.id === current || (current === TOC[0].id && c.props?.className === 'cs-intro'),
  )
  const i = TOC.findIndex((t) => t.id === current)
  const prev = TOC[i - 1]
  const next = TOC[i + 1]
  return (
    <>
      {kids}
      <nav className="pager" aria-label="Chapters">
        {prev ? (
          <a className="pager-link prev" href={`#case-study/${prev.id}`}>
            <span className="pager-k">← Previous</span>
            <span className="pager-t">{prev.n}. {prev.title}</span>
          </a>
        ) : <span />}
        {next && (
          <a className="pager-link next" href={`#case-study/${next.id}`}>
            <span className="pager-k">Next →</span>
            <span className="pager-t">{next.n}. {next.title}</span>
          </a>
        )}
      </nav>
    </>
  )
}

export default function CaseStudy({ tones, section = TOC[0].id }) {
  const active = section
  return (
    <main>
      <section className={`region cs-head ${tones.hero}`}>
        <div className="wrap">
          <div className="bleed-row cs-banner" aria-hidden="true"><span className="bleed-name">Kairos<Duck className="bleed-duck" /></span></div>
          <h1>Kairos case study</h1>
          <nav className="cs-jump" aria-label="Sections">
            {TOC.map((t) => (
              <a key={t.id} href={`#case-study/${t.id}`} aria-current={active === t.id ? 'true' : undefined} className={t.draft ? 'draft' : ''}>
                {t.n}. {t.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className={`region ${tones.read}`}>
        <div className="wrap cs-layout">
          <aside className="toc" aria-label="Contents">
            <p className="toc-k">Contents</p>
            <ol>
              {TOC.map((t) => (
                <li key={t.id}>
                  <a href={`#case-study/${t.id}`} aria-current={active === t.id ? 'true' : undefined} className={t.draft ? 'draft' : ''}>
                    <span>{t.n}</span>{t.title}
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="prose">
            <Chapters current={active}>
            <section className="cs-intro">
              <p>
                Like human memory, AI memory must account for a world that continuously evolves. Information that was once
                accurate may no longer reflect the current state, yet it remains valuable for understanding the past and how
                facts changed over time.
              </p>
              <p>
                This knowledge must be represented in a way that allows agents to reliably retrieve relevant information that
                fits the LLM’s limited context window for an accurate response to users.
              </p>
              <p>
                <strong>Kairos</strong> is an open-source, self-hosted memory system that gives agentic applications accurate, time-aware
                context over changing, interconnected information.
              </p>
            </section>

            <section id="s1">
              <h2><span>1</span>Background: what is AI memory?</h2>
              <p>
                Consider the following scenario: Mark, Ivy, and Alex are a team of engineers building an e-commerce
                application, each using their own AI coding agents. Their project knowledge is scattered across individual
                agent conversations, meeting notes, Linear issues, and their GitHub repository.
              </p>
              <TeamScenario />

              <h3>1.1 Agentic application architecture</h3>
              <p>
                In its simplest form, an agentic application such as Claude consists of three components: an end user,
                the application itself, and a large language model (LLM). The application receives the end user’s query,
                sends it to the LLM, and returns the LLM-generated response to the end user:
              </p>
              <AppLoop />

              <h3>1.2 LLMs are stateless</h3>
              <p><strong>By itself, the LLM remembers nothing between requests:</strong></p>
              <ChatThread />
              <p>
                So if the model itself doesn’t remember anything, how does an application like Claude seem to remember
                previous conversations?
              </p>

              <h3>1.3 The context window</h3>
              <p>
                The answer lies in the LLM’s <strong>context window</strong>. Behind the scenes, Claude passes your conversation history to
                the LLM’s context window, allowing the model to see and “remember” your past messages:
              </p>
              <ChatThread withHistory />
              <p>
                The context window is how an LLM sees and “remembers” information from previous conversations. So every
                memory system ultimately boils down to
                the same question: “what do we put in the context window?”
              </p>
              <p>To illustrate this, let’s design a memory system for an agentic application like Claude.</p>
            </section>

            <section id="s2">
              <h2><span>2</span>Designing a memory system</h2>

              <h3>2.1 Full-context memory</h3>
              <p>
                Let’s start with the simplest possible approach: <strong>full-context memory</strong>. Like the name suggests, this approach
                passes the entire conversation history on every turn:
              </p>
              <SessionMemory mode="full" />
              <p>
                Full-context memory works best when the history is small enough to fit comfortably into the context window,
                or when complete historical context is important. Append-only histories also benefit from prompt caching
                which can reduce costs and latency. Its implementation simplicity makes it a reasonable first default.
              </p>
              <p>
                However, full-context memory does have significant limitations. Every request contains the full history, so
                token cost and latency scale poorly. Response quality suffers as well, since filling the context window with
                redundant or irrelevant information negatively impacts the model’s ability to identify relevant details. And
                because the context window is finite, any unbounded history will eventually outgrow it.
              </p>
              <p>
                When the context window reaches near-capacity, we can reclaim some space by <strong>compacting</strong> the existing context.
                Compaction is inherently lossy, so it cannot be repeated indefinitely without compounding data loss. The only
                real way to prevent data loss is to add <strong>persistence</strong>: save the full history to an external source of truth,
                such as a database. But once the history outgrows the context window, the same problem remains.
              </p>
              <p>
                Let’s try a different approach: instead of supplying the context window with the entire conversation
                history, what if we only passed in the relevant history?
              </p>

              <h3>2.2 Optimizing the context window</h3>
              <p>
                One possible solution is to use a <strong>vector-based memory system</strong>. In this approach, each message is converted
                into a <strong>vector embedding,</strong> which is a numerical representation of its meaning. The system can then search for
                messages based on their similarity to the user’s query:
              </p>
              <SessionMemory mode="vector" />
              <p>
                When the system only needs to support simple queries over a stable, unchanging knowledge base, vector-based
                memory is usually sufficient. But if the system needs to answer more complex queries involving <strong>temporal</strong> or <strong>relational reasoning</strong>, vector search alone falls short.
              </p>
              <VectorFailures />
              <p>Let’s see what we can do to address these failures.</p>

              <h3>2.3 Improving temporal reasoning</h3>
              <p>
                One possible approach to improve our system’s temporal reasoning is to add <strong>temporal metadata</strong> to
                each fact, describing when that fact was true:
              </p>
              <TemporalMeta episode={1} />
              <p>
                Then, when a new fact enters the system, pull out similar facts and mark them as invalid if they contradict
                the new fact:
              </p>
              <TemporalMeta episode={2} />
              <p>
                Validity windows and fact invalidation allows our system to distinguish between historical and current
                knowledge, but there is one major flaw: <strong>invalidation relies on similarity</strong>. An existing fact must be “similar
                enough” to a new fact to be surfaced and invalidated.
              </p>
              <MissedInvalidation />

              <h3>2.4 Improving relational reasoning</h3>
              <p>
                Improving relational reasoning in a vector-based system is difficult, as each embedding represents a
                distinct, isolated fact. One possible approach is to use <strong>multi-hop retrieval</strong>:
              </p>
              <ol className="hops">
                <li>Search the vector store for facts similar to the user query.<span className="hop-ex">“Where does Ivy’s manager live?” → “Ivy reports to Bob”</span></li>
                <li>Using an LLM, extract relevant entities from the retrieved facts.<span className="hop-ex">“Bob”</span></li>
                <li>Using an LLM, generate a follow-up question using the user query and the extracted entities.<span className="hop-ex">“Where does Ivy’s manager Bob live?”</span></li>
                <li>Search the vector store for facts similar to the follow-up question.<span className="hop-ex">“Where does Bob live?” → “Bob lives in Vancouver.”</span></li>
                <li>Repeat until the original question can be answered.</li>
              </ol>
              <p>
                Multi-hop retrieval allows our system to reason across relationships. However, there are two
                major flaws with this approach:
              </p>
              <ol>
                <li>
                  Entities are not consolidated. “Ivy reports to Bob” and “Bob lives in Vancouver” exist as two distinct
                  facts, and nothing specifies whether the two “Bob”s are the same entity.
                </li>
                <li>
                  Relationships are not structured. “Ivy reports to Bob” describes a relationship, but only in text. Nothing
                  records the relationship itself, so the system has to re-derive each relationship during retrieval.
                </li>
              </ol>

              <h3>2.5 Adding explicit structure: temporal knowledge graphs</h3>
              <p>
                Both our solutions for temporal and relational blindness share the same root problem: <strong>facts are only connected by semantic similarity</strong>.
              </p>
              <ul>
                <li>“Ivy retired from her job” contradicts “Ivy works at Google”. But the two facts don’t appear similar, so the old fact is never invalidated.</li>
                <li>“Ivy reports to Bob” and “Bob reports to Ivy” appear nearly-identical, even though they describe opposite relationships.</li>
              </ul>
              <p>
                There’s another approach we can take. Rather than treat each fact as an isolated chunk of meaning, we can
                instead define those facts as explicit, structured relationships between entities, using a <strong>temporal knowledge graph</strong>.
              </p>
              <p>
                <strong>Knowledge graphs</strong> organize information as interconnected networks of <strong>nodes</strong> and <strong>edges</strong>. Each node represents an
                entity, and each edge represents a relationship between entities. This allows our memory system to discover
                facts about an entity by simply following the edges connected to its node.
              </p>
              <KG step={1} />
              <p>
                Temporal knowledge graphs extend basic knowledge graphs with temporal metadata (<code>valid_at</code> and <code>invalid_at</code>) on
                each fact. This allows our memory system to answer two questions:
              </p>
              <ul>
                <li>When was a fact first true?</li>
                <li>When did a fact stop being true?</li>
              </ul>
              <KG step={2} />
              <p>
                <strong>Bi-temporal knowledge graphs</strong> extend temporal knowledge graphs with a second dimension of time,
                allowing the system to distinguish between <strong>event time</strong> and <strong>system time</strong>:
              </p>
              <p className="ts-k">Event time:</p>
              <ul>
                <li><code>valid_at</code>: when the fact first became true in the world.</li>
                <li><code>invalid_at</code>: when the fact stopped being true.</li>
              </ul>
              <p className="ts-k"><strong>System time:</strong></p>
              <ul>
                <li><code>created_at</code>: when the fact was first recorded by the system.</li>
                <li><code>expired_at</code>: when the fact was invalidated by the system.</li>
              </ul>
              <KG step={3} />
              <KG step={4} />
              <p>With a temporal knowledge graph, both of our earlier problems are resolved:</p>
              <GraphFixes />
              <ul>
                <li>When Ivy retires, the system compares the new fact against the existing facts connected to Ivy’s node, finds <code>Ivy--WORKS_AT--&gt;Google</code>, and invalidates it.</li>
                <li>When asked where Ivy’s manager lives, the system searches for facts connected to Ivy’s node, finds <code>Ivy--REPORTS_TO--&gt;Bob</code>, then follows the edges on Bob’s node to find <code>Bob--LIVES_IN--&gt;Vancouver</code>.</li>
              </ul>
              <p>Next, let’s look at how existing memory solutions approach these same problems.</p>
            </section>

            <section id="s3">
              <h2><span>3</span>Existing solutions</h2>
              <CompareTable />
              <p>
                Several tools already give AI agents memory. We look at four of the most widely used, in the same order as
                section 2: from vector-based memory to full temporal knowledge graphs.
              </p>

              <h3>3.1 Mem0</h3>
              <p><strong>What:</strong> A memory and context layer for AI apps. It remembers user preferences, facts, and past context across sessions so models don’t have to replay the entire chat history. Mem0 comes as an open-source library and as a managed platform.</p>
              <p><strong>How:</strong> An LLM pulls short “memories” (facts and preferences) out of conversations and stores them as embeddings in a vector database. Retrieval combines semantic similarity, keyword matching, and entity matching.</p>
              <p><strong>The catch:</strong> Facts have no validity windows. Old memories are kept rather than marked as no longer true which could confuse the LLM. Graph memory is only available on the paid platform.</p>
              <p><strong>Best for:</strong> Remembering user preferences across sessions, in assistants and customer support.</p>

              <h3>3.2 Cognee</h3>
              <p><strong>What:</strong> An open-source memory engine that turns documents, code, and conversations into a knowledge graph plus vector embeddings. While Mem0 focuses on extracting per-user preferences and chat facts, Cognee maps complex relationships across multiple files, codebases, and agents.</p>
              <p><strong>How:</strong> A pipeline uses an LLM to extract entities and relationships into a graph, optionally following a custom ontology, and stores text chunks as vectors. Searches choose between graph and vector retrieval automatically.</p>
              <p><strong>The catch:</strong> It extracts dates for time-based queries but doesn’t track when a fact stops being true.</p>
              <p><strong>Best for:</strong> Grounding agents in a body of documents or domain knowledge, such as a company knowledge base or a collection of research papers.</p>
              <p><strong>Link back:</strong> Cognee solves the relationship problem from section 2.4, connecting facts about the same entity (like “Ivy reports to Bob” and “Bob lives in Vancouver”). It doesn’t solve the time problem from 2.3: knowing which facts are no longer true.</p>

              <h3>3.3 Graphiti</h3>
              <p><strong>What:</strong> An open-source Python framework from the Zep team for building temporal knowledge graphs. It is the engine inside Zep, and Kairos builds on it.</p>
              <p><strong>How:</strong> Episodes are added one at a time. An LLM extracts entities and facts and matches them to existing nodes. Every fact carries bi-temporal validity windows, and contradicted facts are invalidated rather than deleted. Search combines BM25, vector similarity, and graph traversal, then reranks the results. It runs on Neo4j, FalkorDB, or Amazon Neptune.</p>
              <p><strong>The catch:</strong> It’s a library, not a service. It has no authentication, user management, or access control, and its own README describes its reference servers as not production-ready.</p>
              <p><strong>Best for:</strong> Developers building their own memory layer over data that keeps changing.</p>

              <h3>3.4 Zep</h3>
              <p><strong>What:</strong> A commercial, managed context and memory platform built on Graphiti.</p>
              <p><strong>How:</strong> Applications send chat messages or business data. Zep builds temporal graphs for each user, plus shared graphs, and returns a ready-made context block for the prompt. It can be reached through Python, TypeScript, and Go SDKs, a REST API, and MCP.</p>
              <p><strong>The catch:</strong> It runs only in Zep’s cloud since the self-hosted Community Edition was discontinued in April 2025. You pay per use, and your data lives on their servers.</p>
              <p><strong>Best for:</strong> Production teams that want time-aware memory without running the infrastructure themselves.</p>

              <h3>Where this leaves us</h3>
              <p>
                Each of these tools covers part of what Mark, Ivy, and Alex need. Mem0 and Cognee don’t track when facts stop
                being true. Graphiti does, but it’s a library the team would have to turn into a secure, multi-user service
                themselves. Zep is that service, but only as a paid cloud product that holds their data.
              </p>
              <p>
                Kairos fills that gap. It’s open source and self-hosted, built on Graphiti’s bi-temporal knowledge graph, and
                supports user and shared graphs with API-key access through an API, SDK, and MCP server.
              </p>
            </section>

            <section id="s4">
              <h2><span>4</span>Introducing Kairos</h2>
              <h3>4.1 Overview</h3>
              <p>
                Kairos is an open-source, self-hosted memory system built around bi-temporal knowledge graphs. Rather than
                relying on paid, managed memory platforms or building complex memory infrastructure themselves, developers
                can directly integrate Kairos into their AI applications.
              </p>
              <p>
                Under the hood, Kairos builds upon Graphiti as the underlying open-source knowledge graph framework. Graphiti
                extracts entities and facts from source episodes, organizes them into an interconnected graph, and stores the
                result in a Neo4j database.
              </p>
              <p>
                Let’s recap a few terms you’ll see in this discussion. Remember Ivy? She chats with her AI agent “During
                checkout, review the inventory first before accepting an order”.
              </p>
              <VocabGraph />
              <ul>
                <li><strong>Episodes:</strong> The original information we want to preserve.</li>
                <li><strong>Entities:</strong> Distinct subjects extracted from the episode and represented as nodes in the graph.</li>
                <li><strong>Facts:</strong> A relationship between entities, represented as a fact in the graph.</li>
                <li><strong>User graph:</strong> A graph containing knowledge tied to an individual user, such as personal preferences and individual work context.</li>
                <li><strong>Shared graph:</strong> A graph containing shared knowledge that multiple authorized users and agents can contribute to and retrieve from.</li>
              </ul>
              <GraphKinds />
              <p>
                Kairos provides multiple integration options through its API, SDK, and MCP server. This gives developers and
                agents access to interconnected, time-aware knowledge while retaining control over their data and
                infrastructure.
              </p>

              <h3><M>4.2</M> Architecture</h3>
              <h4>Conceptual overview</h4>
              <Architecture />

              <h4>Ingestion <M>and</M> extraction</h4>
              <p>
                The first core phase is ingestion. Kairos identifies how incoming knowledge is represented, relates to
                existing knowledge, and where it should be stored.
              </p>

              <h4>Step 0: Graph configuration</h4>
              <p>
                Every application has different business requirements. For instance, a coding agent may want to capture bugs
                and architectural decisions, while a healthcare support agent cares about patient symptoms and the resulting
                diagnoses.
              </p>
              <p>
                <strong>Custom ontology.</strong> Kairos exposes an ingestion configuration option that can be defined for
                each graph to cater to the application domain. Developers gain increased control over how to represent
                knowledge with custom entities, relationships, and prompts for guided LLM extraction.
              </p>
              <ConfigFig />
              <p>
                <strong>Auto-configuration.</strong> An alternative mechanism is auto-configuration. It automatically
                suggests custom types and extraction instructions based on previously ingested episodes.
              </p>

              <h4>Step 1: Episode submission</h4>
              <p>
                Kairos accepts plain-text, speaker-labelled messages, and structured JSON as episodes. Each episode is
                submitted to one authorized user or shared knowledge graph. Through the MCP connection, an agent uses the
                available skills to decide which authorized graph is the most suitable.
              </p>

              <h4>Step 2: Provenance</h4>
              <p>
                Kairos persists the original episode in PostgreSQL before forwarding it to Graphiti for processing. This
                durable record enables retries of failed ingestion attempts, prevents duplicate submissions, and allows
                tracing extracted facts back to its source episode.
              </p>

              <h4>Step 3: Extraction <M>and</M> entity resolution</h4>
              <p>
                An LLM is used to extract entities and facts from the incoming episode. Matching entities in the graph are identified using its name and semantic similarity to determine if one
                already exists or a new entity should be created. With entity resolution, new information is connected to
                existing knowledge rather than creating independent records.
              </p>

              <h4>Step 4: Knowledge reconciliation <M>and</M> storage</h4>
              <p>
                Before extracted facts are stored in Neo4j, they are first compared against existing relationships for
                knowledge reconciliation. This process verifies whether new knowledge is being introduced, provides
                additional evidence for an existing fact, or invalidates previous facts.
              </p>
              <p>Entity summaries are also continuously updated to provide a consolidated description of the entity.</p>

              <h4>Search <M>and</M> retrieval</h4>
              <p>
                The next core phase is retrieval, which involves identifying what knowledge within the graph is most relevant
                to a given query. Kairos combines retrieval, ranking, and context assembly for optimized context that informs
                the agent’s response.
              </p>

              <h4>Step 5: Search configuration</h4>
              <p>Each search request can choose a preset for how Kairos finds and ranks matches, and one or more scopes for what it returns.</p>
              <p>Presets define the search behaviour:</p>
              <ul>
                <li><strong className="mine">Fast:</strong> BM25 keyword search + vector search. Best for direct lookups where low latency matters.</li>
                <li><strong className="mine">Balanced (Default):</strong> Adds nearby facts within the graph. Best for searches that require minimal surrounding context.</li>
                <li><strong className="mine">Accurate:</strong> Traverses deeper within the graph, using a LLM to rerank facts. Best for ambiguous questions where additional context outweigh extra latency and model costs.</li>
                <li><strong className="mine">Kairos Context:</strong> Adds dated facts with source episodes, assembled using the selected preset.</li>
              </ul>
              <p>Scopes define the types of knowledge to retrieve:</p>
              <ul>
                <li><strong className="mine">Facts (Default):</strong> Extracted relationships with dates and available source episode IDs.</li>
                <li><strong className="mine">Entities:</strong> Named subjects within the graph.</li>
                <li><strong className="mine">Episodes:</strong> Original source records.</li>
              </ul>

              <h4>Step 6: Results <M>and</M> context block</h4>
              <p>The context is returned in one of two available formats:</p>
              <ul>
                <li><strong className="mine">Structured search results:</strong> Individual facts, entities, or episodes with their metadata. This provides developers with greater control over how the retrieved knowledge is used.</li>
                <li><strong className="mine">Context Blocks:</strong> Preformatted facts and episodes that are ready to be passed to the LLM.</li>
              </ul>

              <h4>Step 7: LLM response</h4>
              <p>The relevant context is supplied to the LLM for a final response to the user!</p>
            </section>

            <section id="s5">
              <h2><span>5</span>Walkthrough</h2>
              <p>Let’s follow Ivy’s team from a fresh Kairos deployment to an agent that remembers.</p>

              <h3>Step 1: Set up access</h3>
              <h4>Admin key setup</h4>
              <p>After starting Kairos with Docker Compose, the Admin creates the first admin token on the host and requests a sign-in link:</p>
              <pre className="code"><code>{`uv run kairos admin-tokens bootstrap --name first-admin
uv run kairos login`}</code></pre>
              <p>
                The single-use link opens the dashboard for a 12-hour session. On the Dashboard tab, the operator creates an
                application and its API keys. Each key is shown only once.
              </p>
              <h4>Developer invites</h4>
              <p>
                On the Developers tab, the Admin invites Ivy and grants her access to the team’s shared graph. Ivy opens the
                link within 24 hours and claims the invite. Kairos creates her personal work graph and shows her API key and
                the MCP endpoint.
              </p>

              <h3>Step 2: Inspect ingestion</h3>
              <h4>Available configurations</h4>
              <p>
                Each graph can have an ingestion config: custom entity and relationship types, plus instructions that guide
                extraction. Ivy could also use the auto-configuration, it proposes a config from the graph’s recent episodes,
                and keeps it only if an LLM judge rates it at least as good as the current one.
              </p>
              <h4>Ingesting an episode</h4>
              <p>Ivy’s application saves her message with the Python SDK (or <code>POST /v1/graphs/{'{graph_id}'}/episodes</code> over HTTP):</p>
              <pre className="code"><code>{`episode = await client.episodes.create(
    graph_id=graph.id,
    name="Checkout rule",
    content="During checkout, review the inventory first before accepting an order.",
    type="text",
)`}</code></pre>
              <p>
                In the dashboard, the Episodes tab shows the stored original, its status, and when it was received. The Graphs
                tab shows the entities it produced and the facts between them, each linked back to its source episode.
              </p>

              <h3>Step 3: Search and inspect retrieval</h3>
              <h4>API &amp; SDK</h4>
              <p>Later, Alex’s agent asks how checkout handles orders:</p>
              <pre className="code"><code>{`results = await client.search("How does checkout handle orders?", graph_ids=[team_graph.id])`}</code></pre>
              <p>
                Each fact comes back with its dates and source episode IDs. For a prompt-ready version, <code>client.get_context</code> (or
                <code> POST /v1/search/context</code>) returns a context block of dated facts and source excerpts. The dashboard’s Search
                &amp; traces panel shows which facts were found, how they ranked, and exactly what the model was sent.
              </p>
              <h4>MCP</h4>
              <p>Developers can also skip code entirely. Ivy adds the MCP endpoint to her client with her API key, for example in Claude Code:</p>
              <pre className="code"><code>{`claude mcp add --transport http kairos https://kairos.example.com/mcp --header "Authorization: Bearer <API key>"`}</code></pre>
              <p>
                Her agent can now call <code>list_graphs</code>, <code>search_memory</code>, and <code>add_memory</code>. With the Kairos skills installed
                (<code>gh skill install kairos-memory/kairos --all --agent universal</code>), the agent recalls relevant memory when a task
                starts and saves decisions and progress as it works, only to graphs Ivy can write to.
              </p>
              <p>For full setup steps, see the Kairos README and SDK guide on GitHub.</p>
            </section>

            <section id="s6">
              <h2><span>6</span>Benchmarking</h2>
              <p>
                Our goal in benchmarking Kairos was to verify whether our open-source, self-hosted temporal knowledge graph
                could match or beat paid hosted memory services on accuracy, latency, context size, and ingestion cost. A few
                notes before we go any further. All public benchmarks were configured as intended by the developers.
                Whenever possible we used identical LLM models and judge prompts as others. If a judgement call had to be
                made we tried to err on the side of making the benchmark more difficult. We wanted to expose our flaws so we
                could address them.
              </p>
              <p>
                How data is presented to an LLM matters, it is not always enough to retrieve the relevant facts. Our
                system must present data in a way that makes it easy for the LLM to transform that data into a useful answer. So,
                rather than checking whether expected facts showed up in search results, we evaluated end-to-end answer
                quality using blind judges across multiple domains: synthetic multi-graph healthcare and engineering-team
                storylines, the full 10-conversation LoCoMo benchmark*, and a 50-question stratified sample of
                LongMemEval-S. We matched the exact judge models and prompts used in published baselines, tracked true
                prompt-cache write billing, and tested every change in controlled ablations.
              </p>
              <p>Testing exposed four major shortcomings in default Graphiti:</p>
              <ol className="findings">
                <li>
                  <strong>Fact retrieval hit a ceiling.</strong> Strict fact retrieval topped out at ~81% accuracy, no matter
                  how many facts we returned. Graphiti’s entity summaries quietly leaked undated, invalidated facts, which
                  only confused the answering LLM and inflated costs. Replacing summaries with dated facts and episode
                  excerpts lifted LoCoMo from 79.5% to 88.0% while cutting context size by 27%.
                </li>
                <li>
                  <strong>Ingestion missed facts.</strong> Unconfigured ingestion often produced zero-fact episodes where we
                  would expect multiple facts to be found. Adding a blind A/B-gated, fieldless Auto-Config fixed these
                  extraction gaps without the ~2× token overhead of custom fields.
                </li>
                <li>
                  <strong>Search was slow.</strong> Switching to an open-source, locally hosted embedding model avoided cloud
                  embedding round-trips and fees, dropping search latency from 656 ms p95 to ~92–127 ms.
                </li>
                <li>
                  <strong>Ingestion was expensive.</strong> We weren’t being judicious with our LLM calls during ingestion.
                  Combining a rolling 5-episode prompt cache, a single-call Joint Extractor with selective low-effort
                  reasoning, and <code>state</code> versus <code>event</code> fact protection cut chat ingestion costs by
                  51.8% from Graphiti’s out-of-the-box baseline, and eliminated false invalidation of one-off historical
                  events.
                </li>
              </ol>
              <BenchLatency />
              <BenchCost />
              <p>
                Addressing these bottlenecks allowed Kairos to reach 90.8% accuracy on LoCoMo at ~2,185 tokens. And 90.0%
                (45/50, with 98.9% session recall) on LongMemEval-S using 2,614 tokens, which is 97.7% smaller than
                full-history prompts. The main takeaway is that reliable AI memory depends less on larger context windows or
                clever heuristics and more on clean extraction, strict temporal boundaries, and compact, verifiable context.
              </p>
              <BenchLocomoScatter />
              <BenchLmeScatter />
              <p className="footnote">
                *Though LoCoMo has fallen out of favor we still used it as one of our benchmarks. In a vacuum there are
                better tests, but by replicating the exact conditions (judging prompts, LLM model selection) we are able to
                use it to get an idea of how Kairos stacks up vs some of the leading options.
              </p>
            </section>

            <Stub id="s7" n="7" title="Design decisions and tradeoffs" />
            <Stub id="s8" n="8" title="Future work" />
            </Chapters>
          </article>
        </div>
      </div>
    </main>
  )
}

function Stub({ id, n, title }) {
  return (
    <section id={id} className="stub">
      <h2><span>{n}</span>{title}</h2>
      <p className="todo">Coming soon.</p>
    </section>
  )
}
