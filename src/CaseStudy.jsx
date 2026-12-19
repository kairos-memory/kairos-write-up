import Duck from './Duck.jsx'
import { Children } from 'react'
import Architecture from './figures/Architecture.jsx'
import VectorFailures from './figures/VectorFailures.jsx'
import { TeamScenario, AppLoop, ChatThread, SessionMemory, GraphFixes, TemporalMeta, CompareApproaches, KG, VocabGraph, ConfigFig } from './figures/Diagrams.jsx'
import { BenchLocomoScatter, BenchLmeScatter, BenchLatency, BenchCost } from './figures/BenchFigs.jsx'
import './case.css'

// Table of contents. "draft" marks sections that have no prose in Case Study V1 yet.
export const TOC = [
  { id: 's1', n: '1', title: 'Background: what is AI memory?' },
  { id: 's2', n: '2', title: 'Designing a memory system' },
  { id: 's3', n: '3', title: 'Existing solutions' },
  { id: 's4', n: '4', title: 'Introducing Kairos' },
  { id: 's5', n: '5', title: 'Benchmarking' },
  { id: 's6', n: '6', title: 'Engineering challenges and design decisions' },
  { id: 's7', n: '7', title: 'Future work', draft: true },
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
      {/* Below 1080px the side menu is hidden, so a thin bar pinned to the bottom of the screen moves between chapters */}
      <nav className="cs-bottom" aria-label="Chapter navigation">
        {prev ? <a href={`#case-study/${prev.id}`} className="cs-bottom-prev">← {prev.title}</a> : <span />}
        <span className="cs-bottom-n">{TOC[i].n}/{TOC.length}</span>
        {next ? <a href={`#case-study/${next.id}`} className="cs-bottom-next">{next.title} →</a> : <span />}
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
                AI agents operate in a constantly-changing world. What was true yesterday may no longer be true today,
                and each change can ripple across related facts. Yet, historical facts remain valuable for explaining how
                the present came to be.
              </p>
              <p>
                Like human memory, an agent’s memory must preserve the current state of facts, their historical context,
                and the relationships between them. When responding to queries, it must also retrieve temporally relevant
                knowledge.
              </p>
              <p>
                <strong>Kairos</strong> is an open-source, self-hosted temporal memory system built for this purpose. It gives agentic
                applications time-aware context over an evolving, interconnected knowledge base.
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
              <p>By itself, the LLM retains no memory between requests:</p>
              <ChatThread />
              <p>
                So if the model itself doesn’t remember anything, how does an application like Claude seem to remember
                previous conversations?
              </p>

              <h3>1.3 The context window</h3>
              <p>
                The answer lies in the LLM’s <strong>context window</strong>. Behind the scenes, Claude passes your conversation history
                with each request, giving the model access to your previous messages:
              </p>
              <ChatThread withHistory />
              <p>
                If LLMs rely on the context window to recall information, then every memory system ultimately boils down to
                the same question:
              </p>
              <p className="pull"><strong>What do we put in the context window?</strong></p>
              <p>To illustrate this, let’s walk through the design of an agentic memory system.</p>
            </section>

            <section id="s2">
              <h2><span>2</span>Designing a memory system</h2>

              <h3>2.1 Full-context memory</h3>
              <p>
                Let’s start with the simplest possible approach: <strong>full-context memory</strong>. Like the name suggests, this approach
                passes the entire conversation history to the LLM on every turn:
              </p>
              <SessionMemory mode="full" />
              <p>
                Full-context memory works best when the history fits comfortably within the context window and complete
                historical context is important. Its simplicity makes it a reasonable first default.
              </p>
              <p>However, full-context memory has significant limitations:</p>
              <ul>
                <li>Every request contains the full conversation history, so token costs and latency scale poorly.</li>
                <li>Filling the context window with noise reduces the model’s ability to identify relevant details, causing response quality to suffer.</li>
                <li>The context window is finite, so an unbounded conversation history will eventually outgrow it.</li>
              </ul>
              <p>
                As the context window approaches capacity, we can reclaim some space by <strong>compacting</strong> the existing context.
                However, compaction is inherently lossy, so it cannot be repeated indefinitely without compounding data loss.
                We can prevent data loss by <strong>persisting</strong> the full history to an external source of truth, such as a
                database. But once the history outgrows the context window, the same problems remain.
              </p>
              <p>
                Let’s try a different approach: instead of supplying the context window with the entire conversation
                history, what if we only passed in the relevant history?
              </p>

              <h3>2.2 Optimizing the context window</h3>
              <p>
                One possible solution is to use a <strong>vector-based memory system</strong>. In this approach, each message is converted
                into a <strong>vector embedding</strong> that represents its meaning. The system can then search for messages based on
                their semantic similarity to the user’s query:
              </p>
              <SessionMemory mode="vector" />
              <p>
                Vector-based memory works well for simple queries over a stable, unchanging knowledge base. But if the system
                needs to answer more complex queries involving <strong>temporal</strong> or <strong>relational reasoning</strong>, vector search
                alone can fall short.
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
                When a new fact enters the system, we retrieve semantically similar facts, and mark them as invalid if they
                contradict the new fact:
              </p>
              <TemporalMeta episode={2} />
              <p>
                Validity windows and fact invalidation allow our system to distinguish between historical and current
                knowledge, but there is one major limitation: <strong>invalidation relies on similarity</strong>. An existing fact must
                be considered “similar enough” to an incoming fact to be retrieved and evaluated for contradictions.
              </p>

              <h3>2.4 Improving relational reasoning</h3>
              <p>
                Improving relational reasoning in a vector-based system is challenging because each embedding represents a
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
                Multi-hop retrieval allows our system to reason across relationships by using the results of one search to
                inform the next. However, there are two major flaws with this approach:
              </p>
              <ol>
                <li>
                  <strong>Entities are not consolidated.</strong> “Ivy reports to Bob” and “Bob lives in Vancouver” exist as two
                  distinct facts, and nothing specifies whether the two “Bob”s are the same entity.
                </li>
                <li>
                  <strong>Relationships are not structured.</strong> “Ivy reports to Bob” describes a relationship, but that
                  relationship exists only in text. The system must infer it each time during retrieval.
                </li>
              </ol>

              <h3>2.5 Adding explicit structure: temporal knowledge graphs</h3>
              <p>
                Both our solutions for temporal and relational blindness share the same root problem: <strong>facts are only connected by semantic similarity</strong>.
              </p>
              <ul>
                <li>“Ivy retired from her job” contradicts “Ivy works at Google”. But if the two facts aren’t sufficiently similar, the old fact may never be retrieved and invalidated.</li>
                <li>“Ivy reports to Bob” and “Bob reports to Ivy” appear nearly-identical, even though they describe opposite relationships.</li>
              </ul>
              <p>
                Rather than treat each fact as an isolated chunk of meaning, what if we stored facts as explicit relationships
                between entities instead? We can accomplish this using a <strong>temporal knowledge graph</strong>.
              </p>
              <p>
                <strong>Knowledge graphs</strong> organize information as interconnected networks of <strong>nodes</strong> and <strong>edges</strong>. Each node represents an
                entity, and each edge represents a relationship between entities. This allows our memory system to discover
                facts about an entity by simply following the edges connected to its node.
              </p>
              <KG step={1} />
              <p>
                <strong>Temporal knowledge graphs</strong> extend basic knowledge graphs with temporal metadata (<code>valid_at</code> and <code>invalid_at</code>) on
                each fact. This allows our memory system to answer two questions:
              </p>
              <ul>
                <li>When did a fact become true?</li>
                <li>When did it stop being true?</li>
              </ul>
              <KG step={2} />
              <p>
                <strong>Bi-temporal knowledge graphs</strong> extend temporal knowledge graphs with a second dimension of time,
                allowing the system to distinguish between <strong>event time</strong> and <strong>system time</strong>:
              </p>
              <p className="ts-k"><strong>Event time</strong> describes when a fact was true in the world:</p>
              <ul>
                <li><code>valid_at</code>: when the fact became true.</li>
                <li><code>invalid_at</code>: when the fact stopped being true.</li>
              </ul>
              <p className="ts-k"><strong>System time</strong> describes when the system considered a fact to be true:</p>
              <ul>
                <li><code>created_at</code>: when the system recorded the fact.</li>
                <li><code>expired_at</code>: when the system invalidated the fact.</li>
              </ul>
              <KG step={3} />
              <KG step={4} />
              <p>
                By tracking two dimensions, we can reconstruct both what was true at a given point in time, and what the
                system knew at that time.
              </p>
              <p>Let’s revisit our earlier examples using a temporal knowledge graph:</p>
              <GraphFixes />
              <ul>
                <li><strong>Temporal reasoning:</strong> When Ivy retires, the system compares the new fact against the existing facts connected to Ivy’s node, finds <code>Ivy --WORKS_AT--&gt; Google</code>, and invalidates it.</li>
                <li><strong>Relational reasoning:</strong> When asked where Ivy’s manager lives, the system searches for facts connected to Ivy’s node, finds <code>Ivy --REPORTS_TO--&gt; Bob</code>, then follows the edges on Bob’s node to find <code>Bob --LIVES_IN--&gt; Vancouver</code>.</li>
              </ul>
              <p>
                In both scenarios, the graph provides the explicit connections between facts that would otherwise need to be
                inferred during retrieval.
              </p>
              <p>Next, let’s look at how some existing systems approach these same challenges.</p>
            </section>

            <section id="s3">
              <h2><span>3</span>Existing solutions</h2>
              <p>
                While researching the agentic memory problem domain, we explored several existing solutions. Each took a
                slightly different approach to storing and retrieving memories, with tradeoffs that helped shape what we
                wanted to build with Kairos.
              </p>
              <CompareApproaches />

              <h3>3.1 DIY</h3>
              <p>
                For applications with relatively simple memory requirements, building a basic vector database and similarity
                search may be sufficient.
              </p>
              <p>
                However, as facts change and relationships grow more complex, developers would need to handle entity
                resolution, contradiction detection, fact invalidation, and retrieval themselves. Given the engineering
                effort required to build and maintain their own memory pipeline, it may be worth considering a pre-built
                solution.
              </p>

              <h3>3.2 Open-source solutions</h3>
              <ul>
                <li>
                  <strong>Mem0 OSS takes a vector-first approach,</strong> using an LLM to extract and retrieve facts from
                  conversations. It is well suited for applications that need to remember stable facts and preferences with
                  minimal integration overhead. Mem0’s main limitation is that its open-source version does <strong>not</strong> provide
                  temporal or relational reasoning.
                </li>
                <li>
                  <strong>Cognee combines vector search with knowledge graphs to</strong> map complex multi-hop relationships across
                  data from multiple sources. Out of the box, it can answer time-based queries such as “What happened in
                  2012?”, but not validity-based queries such as “Which of these facts is still true today?”
                </li>
                <li>
                  <strong>Graphiti</strong> is an open-source framework for building and querying bi-temporal knowledge graphs. It
                  provides the core operations needed to answer time-based, validity-based, and multi-hop queries. However,
                  it is <strong>not a complete solution on its own</strong>. Developers would need to build a service around it to
                  manage access, preserve source data, and customize ingestion and retrieval behaviour.
                </li>
              </ul>
              <p>
                Open-source self-hosted solutions give developers full control over their data and infrastructure, but it
                makes them responsible for the deployment, maintenance, and scaling of their memory systems. Teams looking
                for a more hands-off approach may want to consider a managed solution instead.
              </p>

              <h3>3.3 Managed solutions (memory-as-a-service)</h3>
              <p>
                Many open-source solutions offer managed platforms as a paid service. For example, <strong>Mem0 Platform</strong> and <strong>Cognee
                Cloud</strong> are managed versions of Mem0 and Cognee, respectively. <strong>Zep</strong> is a memory-as-a-service (MaaS) layer
                built on Graphiti, adding production features that extend Graphiti’s capabilities: APIs, SDKs, graph access
                control, tenant management, and hosted infrastructure.
              </p>
              <p>While managed solutions are convenient, they come with their own tradeoffs:</p>
              <ul>
                <li><strong>Data custody:</strong> User data typically lives on the provider’s infrastructure, which can be an issue for teams with strict data compliance requirements.</li>
                <li><strong>Vendor lock-in:</strong> Switching providers can involve considerable engineering effort to rewrite integration code and migrate data.</li>
                <li><strong>Pricing:</strong> Teams have limited control over pricing and remain subject to the provider’s billing model.</li>
              </ul>

              <h3>3.4 Where this leaves us</h3>
              <p>
                Each of these solutions address part of what Mark, Ivy, and Alex need. Of the open-source solutions we
                explored, Graphiti most closely met their temporal and relational reasoning needs. However, Graphiti is a
                library the team would have to turn into a secure, multi-user service themselves. Zep provides that service,
                but introduces dependencies on a managed provider’s infrastructure and pricing model.
              </p>
              <p>
                How can a team gain the bi-temporal capabilities of Graphiti and the ease of integration of a managed service,
                all while retaining control over their infrastructure and data?
              </p>
            </section>

            <section id="s4">
              <h2><span>4</span>Introducing Kairos</h2>
              <p>
                Kairos fills that gap as an open-source, self-hosted memory system built on Graphiti’s bi-temporal knowledge
                graphs. It adds what the team would otherwise need to build themselves: APIs, SDKs, MCP servers,
                authentication, graph access control, and tenant management. With Kairos, developers can integrate time-aware
                memory into their agentic applications without relying on a managed service or building their own memory
                pipeline.
              </p>

              <h3>4.1 Terminology</h3>
              <p>
                First, let’s define some terminology. Remember Ivy? While working on the checkout feature for the e-commerce
                application, she sends her AI agent the following message: “During checkout, review the inventory first
                before accepting an order.”
              </p>
              <p>This is an <strong>episode</strong>: a raw, unprocessed input that we want to preserve in the system.</p>
              <p>
                From each episode, we extract <strong>entities</strong> such as people, objects, and concepts, and store them as <strong>nodes</strong> in
                the graph. We also extract the relationships between these entities, called <strong>facts</strong>, and store them as <strong>edges</strong> connecting
                those nodes.
              </p>
              <VocabGraph />
              <p>Kairos supports two types of graphs:</p>
              <ul>
                <li><strong>User graphs</strong> contain knowledge specific to an individual user, such as Mark’s personal preferences and work context.</li>
                <li><strong>Shared graphs</strong> contain knowledge shared between multiple users, such as the team’s architectural decisions and project requirements.</li>
              </ul>

              <h3>4.2 System architecture</h3>
              <p>Kairos consists of four main components:</p>
              <ul>
                <li><strong>FastAPI server:</strong> Coordinates authentication, graph access, ingestion, and retrieval.</li>
                <li><strong>Postgres:</strong> Stores access permissions, configurations, and raw source episodes.</li>
                <li><strong>Graphiti:</strong> Handles temporal graph operations, including episode extraction, entity resolution, and fact invalidation.</li>
                <li><strong>Neo4j:</strong> Stores the bi-temporal knowledge graph built by Graphiti.</li>
              </ul>
              <p>Clients can connect to Kairos through the MCP server, Python SDK, or the REST API directly:</p>
              <Architecture />

              <h3>4.3 Memory pipeline architecture</h3>
              <p>
                Next, let’s zoom in on Kairos’ memory pipeline architecture. At a high level, the pipeline consists of two core
                phases: <strong>ingestion</strong> and <strong>retrieval</strong>.
              </p>

              <h4>Ingestion</h4>
              <p>
                During <strong>ingestion</strong>, Kairos extracts entities and facts from an incoming episode, reconciles them with existing
                knowledge, and stores them in the graph.
              </p>

              <h4>Step 0: Configure the graph</h4>
              <p>
                Every application has different business requirements. A coding agent might want to track architectural
                design decisions and ongoing bugs, while a healthcare support agent might need to remember patient histories,
                prescribed medications, and treatment plans.
              </p>
              <p>
                To accommodate these differences, Kairos allows developers to define a custom ontology for each graph.
                Developers can specify the entity and fact types to extract, along with custom extraction instructions catered
                to their specific application domain.
              </p>
              <ConfigFig />
              <p>
                Kairos also provides an auto-configuration feature, which suggests or improves a configuration based on
                previously ingested episodes.
              </p>

              <h4>Step 1: Submit an episode</h4>
              <p>
                Once the graph is configured, the first step in the ingestion pipeline is <strong>episode submission</strong>. Each episode
                is submitted to exactly one target graph, in one of three formats: plain-text messages, speaker-labelled
                conversation turns, or structured JSON data. The target graph is specified either manually (by the
                developer), or through an MCP skill (by an agent).
              </p>

              <h4>Step 2: Record the episode (provenance)</h4>
              <p>
                Once an episode is submitted, Kairos saves the original episode to Postgres before forwarding it to Graphiti
                for processing. This durable record allows Kairos to retry failed ingestion attempts, detect duplicate
                submissions, and trace extracted facts back to their source episodes.
              </p>

              <h4>Step 3: Extract and resolve entities</h4>
              <p>
                Next, an LLM extracts entities from the incoming episode and resolves them against the existing graph. Kairos
                uses entity names and semantic similarity to find potential duplicates in the existing graph. If a duplicate
                entity is found, the existing node is reused; otherwise, a new node is created. This process, known as <strong>entity
                resolution</strong>, allows new facts to connect to existing knowledge without creating duplicate entities.
              </p>

              <h4>Step 4: Extract and resolve facts</h4>
              <p>
                Fact resolution follows a similar process as entity resolution. Kairos compares each incoming fact against
                existing ones to determine whether it introduces new knowledge, provides additional evidence for an existing
                fact, or supersedes a previous one. When a fact is superseded, Kairos marks it as invalid while preserving its
                history.
              </p>

              <h4>Step 5: Update the graph</h4>
              <p>Finally, the episode, entities, and facts are written to the target graph in Neo4j.</p>

              <h4>Retrieval</h4>
              <p>
                The second phase of the memory pipeline is <strong>retrieval</strong>, which involves finding, formatting, and returning the
                most relevant knowledge for a given query.
              </p>

              <h4>Step 6: Configure the search</h4>
              <p>
                Each search request can specify a <strong>preset</strong> to determine how Kairos finds and ranks results, and one or more <strong>scopes</strong> to
                determine what it retrieves.
              </p>
              <p><strong>Presets</strong> define the search behavior:</p>
              <ul>
                <li><strong>Fast</strong> combines keyword search with vector search. Best for direct lookups where low latency matters.</li>
                <li><strong>Balanced</strong> builds on Fast by retrieving neighbouring facts in the graph. Best for queries that require a small amount of surrounding context.</li>
                <li><strong>Accurate</strong> explores a greater number of neighbouring facts and uses an LLM to rerank facts by relevance. Best for complex or ambiguous queries where additional context justifies the increased latency and cost.</li>
              </ul>
              <p>
                <strong>Scopes</strong> define the knowledge types to retrieve. By default, Kairos returns facts, but developers can request any
                combination of facts, entities, and episodes.
              </p>

              <h4>Step 7: Retrieve and rank results</h4>
              <p>Once the search is configured, Kairos retrieves and ranks relevant knowledge from the selected graphs using the chosen preset.</p>
              <p>
                Unlike ingestion, which targets a single graph, retrieval can span multiple graphs so that an agent can draw on
                both personal and shared knowledge in a single request.
              </p>

              <h4>Step 8: Format and return the context</h4>
              <p>The retrieved knowledge is returned to the application in one of two formats:</p>
              <ul>
                <li><strong>Structured JSON</strong> returns results grouped by scope (<code>{'{ "facts": [...], "entities": [...], "episodes": [...] }'}</code>). Best for developers who want greater control over how to use the returned knowledge.</li>
                <li><strong>Context block</strong> returns results as a pre-formatted text block. Best for agentic workflows where the returned knowledge is passed directly into a LLM’s context window.</li>
              </ul>
              <p>Finally, the application passes the retrieved knowledge to the answering LLM to generate an informed answer for the end user.</p>
            </section>

            <section id="s5">
              <h2><span>5</span>Benchmarking</h2>
              <p>
                We benchmarked Kairos to test how it compared against other memory services on four measures: accuracy,
                latency, context size, and ingestion cost.
              </p>
              <p>To keep comparisons as fair as possible:</p>
              <ul>
                <li>We configured each public benchmark as intended by its developers.</li>
                <li>Wherever possible, we used the same models and judge prompts as other evaluators.</li>
                <li>Whenever benchmark instructions were ambiguous, we chose the interpretation that made the benchmark more difficult.</li>
              </ul>
              <p>We wanted the benchmarks to expose our solution’s flaws so that we could address them.</p>
              <p>
                We evaluated end-to-end answer quality using blind judges across four datasets: synthetic multi-graph
                healthcare- and engineering-team storylines, the full 10-conversation LoCoMo benchmark*, and a 50-question
                stratified sample of LongMemEval-S. We used the same judge models and prompts as the published baselines,
                tracked true prompt-cache write billing, and tested every change in controlled ablations.
              </p>
              <p className="footnote">
                *Although LoCoMo is not the most rigorous benchmark by modern standards, we still included it in our
                benchmarking work. By using the same judging prompts and models as other providers, we offer a consistent
                comparison between Kairos and the leading alternatives.
              </p>

              <p>Testing exposed several bottlenecks in Graphiti:</p>
              <div className="dd-wrap">
                <table className="dd-table">
                  <thead><tr><th>Problem (baseline)</th><th>Solution (Kairos)</th><th>Result (before → after)</th></tr></thead>
                  <tbody>
                    {[
                      ['Graphiti’s entity summaries contained facts that are undated and possibly stale.', 'Replace entity summaries with dated facts and episode excerpts.', 'Accuracy (LoCoMo): 79.5% → 88.0%. Context size: −27%.'],
                      ['Unconfigured ingestion often produced zero-fact episodes.', 'Add blind A/B-tested auto-configuration for custom ontologies.', 'Zero-fact episodes (LongMemEval-S): 41% → 2.2%.'],
                      ['Hosted embedding model calls added round-trip latency during search.', 'Switch to an open-source, locally-hosted embedding model.', 'P95 latency: 656 ms → ~92–127 ms.'],
                      ['Graphiti did not utilize prompt caching during ingestion.', 'Add a rolling 5-episode prompt cache.', 'Ingestion token cost: −39.6% (54.5% cached).'],
                      ['Graphiti’s extraction pipeline made separate LLM calls for facts and entities.', 'Merge extraction into a single-call joint extraction pipeline.', 'Extraction token cost: −54.5%.'],
                    ].map(([p, so, r]) => (
                      <tr key={p}><td>{p}</td><td data-label="Solution (Kairos)">{so}</td><td data-label="Result (before → after)">{r}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <BenchLatency />
              <BenchCost />
              <p>
                Addressing these bottlenecks allowed Kairos to reach 90.8% accuracy on LoCoMo at ~2,185 tokens, and 90.0%
                (45/50, with 98.9% session recall) on LongMemEval-S at ~2,614 tokens (97.7% smaller than full-history prompts).
              </p>
              <BenchLocomoScatter />
              <BenchLmeScatter />
              <p>
                The main takeaway is that reliable AI memory depends less on large context windows or clever heuristics and
                more on clean extraction, strict temporal boundaries, and compact, verifiable context.
              </p>
            </section>

            <section id="s6">
              <h2><span>6</span>Engineering challenges and design decisions</h2>

              <h3>6.1 Graph isolation and access control</h3>
              <p>
                The first guarantee we needed to build was graph access control. Given that every user has their own personal
                graph and potentially many shared graphs, how do we guarantee that ingestion and retrieval target the correct
                graphs?
              </p>
              <p>
                Kairos started on Neo4j’s Community Edition, which only supports a single graph per database. This meant that
                all episodes were ingested into the same graph, and there were no boundaries between individual user knowledge
                and shared team-wide knowledge.
              </p>
              <p>To separate personal memory from shared memory, we had two options:</p>
              <ul>
                <li>Switch to a Graphiti database provider that supports multiple graphs in the same database. This would give us database-level isolation, but would require queries across multiple graphs to run as a two-step search-then-merge operation.</li>
                <li>Continue using Neo4j, and divide the graph into sub-graphs with logical, enforceable boundaries. This would give us single-query searches across multiple graphs, but would require us to both implement the logical boundaries and the rules that enforced them.</li>
              </ul>
              <p>We chose the second option for two reasons:</p>
              <ul>
                <li>Neo4j is Graphiti’s most well-tested database backend, and would be the simplest option to continue development on.</li>
                <li>An agent searching both personal and shared memory could continue doing so in a single query.</li>
              </ul>
              <p>
                Graphiti provides a <code>group_id</code> field on all nodes and edges, which we used as a namespace for each
                sub-graph. However, namespaces alone do not enforce authorization. To address that limitation, Kairos verifies
                application ownership, restricts searches to requested graphs, and rejects any results outside that selection.
              </p>
              <p>This design decision raised another question: <strong>Who determines which graphs an individual user can access?</strong></p>
              <p>
                We decided that because an integrating application should know which graphs each of its users are allowed to
                access, we would delegate end-user authorization to the application developer.
              </p>
              <p>
                Agents connecting directly through MCP have no such backend in between, so we introduced per-developer graph
                permissions for MCP tool calls.
              </p>

              <h3>6.2 Episode recovery and cross-database consistency</h3>
              <p>
                The second guarantee we needed to build was episode recovery. Given that ingestion can fail at any point in the
                pipeline, how do we guarantee that failed episodes can be recovered?
              </p>
              <p>
                We chose to use Postgres as the source of truth. Kairos saves every episode to Postgres first, before it can be
                ingested by Graphiti. If ingestion fails at any point after that, the episode can be recovered and retried from
                the Postgres record. Otherwise, Kairos waits for Graphiti to finish ingesting, then marks the Postgres record as
                succeeded.
              </p>
              <p>
                This design decision introduced a new failure scenario: What happens if Neo4j successfully stores an episode,
                but Postgres fails to record that episode as succeeded?
              </p>
              <p>
                Blindly retrying ingestion could incur unnecessary LLM costs and bloat Neo4j with duplicate episodes. To address
                this, Kairos relies on three mechanisms:
              </p>
              <ul>
                <li><strong>Idempotency</strong> prevents duplicate processing. Repeated requests with the same key and payload within 24 hours return the existing ingestion status without re-running extraction.</li>
                <li><strong>Retries</strong> allow confirmed ingestion failures to be replayed from saved Postgres records.</li>
                <li><strong>Reconciliation</strong> allows missing links between a pending-stuck Postgres episode and a confirmed successful ingestion to be repaired.</li>
              </ul>

              <h3>6.3 Cross-graph ingestion concurrency</h3>
              <p>
                The third guarantee we needed to build was safe concurrent ingestion. Given that each episode ingestion can
                depend on the episodes ingested before it, how do we guarantee that concurrent ingestions do not corrupt each
                other?
              </p>
              <p>
                Our initial prototype answered this question with a global ingestion lock. Every episode ingestion queued behind
                the same lock, regardless of graph. This solved the concurrency problem, but it also meant that Kairos could only
                ingest one episode at a time. We needed sequential ingestion for episodes that could influence each other, and
                concurrent ingestion for those that could not.
              </p>
              <p>
                To solve this, we decided to keep each episode scoped to exactly one sub-graph, so an episode could never
                influence any nodes or edges outside of its own sub-graph. Then, we replaced the global lock with a per-graph
                lock. This allows Kairos to ingest episodes into the same graph one by one, while episodes in different graphs
                are ingested in parallel.
              </p>
            </section>


            <Stub id="s7" n="7" title="Future work" />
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
