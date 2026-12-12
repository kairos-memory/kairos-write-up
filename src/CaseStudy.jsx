import { useEffect, useState } from 'react'
import GraphSteps from './figures/GraphSteps.jsx'
import Architecture from './figures/Architecture.jsx'
import VectorFailures from './figures/VectorFailures.jsx'
import { TeamScenario, AppLoop, TurnChain, SessionMemory, TemporalMeta, CompareTable, KG, GraphKinds, VocabGraph, ConfigFig } from './figures/Diagrams.jsx'
import MissedInvalidation from './figures/MissedInvalidation.jsx'
import { BenchLocomoScatter, BenchLmeScatter } from './figures/BenchFigs.jsx'
import './case.css'

// Marks text Claude wrote or changed (shown with the "Claude's text" toggle).
const M = ({ children }) => <span className="mine">{children}</span>
import { nav } from './lib.js'

// Table of contents. "draft" marks sections that have no prose in Case Study V1 yet.
export const TOC = [
  { id: 's1', n: '1', title: 'Background: what is AI memory?' },
  { id: 's2', n: '2', title: 'Designing a memory system' },
  { id: 's3', n: '3', title: 'Existing solutions' },
  { id: 's4', n: '4', title: 'Introducing Kairos' },
  { id: 's5', n: '5', title: 'Walkthrough', draft: true },
  { id: 's6', n: '6', title: 'Benchmarking' },
  { id: 's7', n: '7', title: 'Design decisions and tradeoffs', draft: true },
  { id: 's8', n: '8', title: 'Future work', draft: true },
]

function useActiveSection() {
  const [active, setActive] = useState('s1')
  useEffect(() => {
    const els = TOC.map((t) => document.getElementById(t.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

const go = (id) => (e) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function CaseStudy({ tones }) {
  const active = useActiveSection()
  useEffect(() => {
    if (nav.pendingSection) {
      const id = nav.pendingSection
      nav.pendingSection = null
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
    }
  }, [])
  return (
    <main>
      <section className={`region cs-head ${tones.hero}`}>
        <div className="wrap">
          <div className="bleed-row cs-banner" aria-hidden="true"><span className="bleed-name">Kairos</span></div>
          <h1>Kairos case study</h1>
          <nav className="cs-jump" aria-label="Sections">
            {TOC.map((t) => (
              <a key={t.id} href={`#case-study`} onClick={go(t.id)} className={t.draft ? 'draft' : ''}>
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
                  <a href="#case-study" onClick={go(t.id)} aria-current={active === t.id ? 'true' : undefined} className={t.draft ? 'draft' : ''}>
                    <span>{t.n}</span>{t.title}
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="prose">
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
                In its simplest form, an agentic application such as Claude Code consists of three components: an end user,
                the application itself, and a large language model (LLM). The application receives the end user’s query,
                sends it to the LLM, and returns the LLM-generated response to the end user:
              </p>
              <AppLoop />

              <h3>1.2 LLMs are stateless</h3>
              <p><strong>By itself, the LLM remembers nothing between requests:</strong></p>
              <TurnChain />
              <p>
                So if the model itself doesn’t remember anything, how does an application like Claude seem to remember the
                things you’ve said to it?
              </p>

              <h3>1.3 The context window</h3>
              <p>
                The answer lies in the LLM’s <strong>context window</strong>. Behind the scenes, Claude passes your conversation history to
                the model’s context window, allowing it to “remember” your past messages and answer accordingly.
              </p>
              <TurnChain withHistory />
              <p>
                The context window is the only way to give an LLM memory. So every memory system ultimately boils down to
                the same question: “what do we put in the context window?”
              </p>
              <p>To illustrate this, let’s design a memory system for an agentic application like Claude.</p>
            </section>

            <section id="s2">
              <h2><span>2</span>Designing a memory system</h2>

              <h3>2.1 Full-context memory</h3>
              <p>
                Let’s start with the simplest possible approach: <strong>full-context memory</strong>. Like the name suggests, this approach
                simply passes the entire conversation history into context on every turn:
              </p>
              <SessionMemory mode="full" />
              <p>
                Full-context memory works best when the history is small enough to fit comfortably into the context window,
                especially if the history is append-only and therefore cacheable. It’s also the simplest possible memory
                system, which makes it a reasonable first default.
              </p>
              <p>
                However, full-context memory does have significant limitations. Every request resends the full history, so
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
                into a <strong>vector embedding</strong> - a numerical representation of its meaning. The system can then search for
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
                One possible approach to improve a vector-based memory system’s temporal reasoning is to add <strong>temporal metadata</strong> to
                each fact describing when that fact was true:
              </p>
              <TemporalMeta episode={1} />
              <p>
                Then, when a new fact enters the system, pull out similar facts and mark them as invalid if they contradict
                the new fact:
              </p>
              <TemporalMeta episode={2} />
              <p>
                Validity windows and fact invalidation allows our system to distinguish between historical and current
                knowledge, but there is one major flaw: <strong>invalidation relies on similarity</strong>. Existing facts that a new fact
                contradicts - but doesn’t sound similar to - are never surfaced, and therefore never invalidated.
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
                Multi-hop retrieval allows our system to - in theory - reason across relationships. However, there are two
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
                Knowledge graphs organize information as interconnected networks of nodes and edges. Each node represents an
                entity, and each edge represents a relationship between entities. This allows our memory system to find
                information about an entity by simply following the edges connected to that entity’s node.
              </p>
              <KG step={1} />
              <p>
                Temporal knowledge graphs extend basic knowledge graphs with temporal metadata (<code>valid_at</code> and <code>invalid_at</code>) on
                each fact. This allows our memory system to answer two questions:
              </p>
              <ul>
                <li>When was a fact first true?</li>
                <li>When did a fact first stop being true?</li>
              </ul>
              <KG step={2} />
              <p>
                Bi-temporal knowledge graphs extend temporal knowledge graphs with a second axis of temporal metadata,
                allowing the system to distinguish between event time and system time:
              </p>
              <p className="ts-k">Event time:</p>
              <ul>
                <li><code>valid_at</code>: when the fact first became true in the world.</li>
                <li><code>invalid_at</code>: when the fact first stopped being true.</li>
              </ul>
              <p className="ts-k"><strong>System time:</strong></p>
              <ul>
                <li><code>created_at</code>: when the fact was first recorded by the system.</li>
                <li><code>expired_at</code>: when the fact was first invalidated by the system.</li>
              </ul>
              <KG step={3} />
              <KG step={4} />
              <GraphSteps />
              <p>
                During retrieval, a combination of BM25 (keyword search), vector similarity, and graph traversal is used to
                search context. Graph traversal enables discovery of interconnected facts that may have been overlooked by
                the first two methods. The retrieved context can be further refined using the validity window associated
                with facts to reflect the time period in question.
              </p>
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
              <p>An LLM is used to extract entities and facts from the incoming episode.</p>
              <p>
                Matching entities in the graph are identified using its name and semantic similarity to determine if one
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

            <Stub id="s5" n="5" title="Walkthrough" items={['set up access', 'inspect ingestion', 'search and inspect retrieval', 'admin key setup', 'developer invites', 'available configurations', 'example API and SDK walkthrough', 'MCP walkthrough (connection and skills)']} />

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
                retrieval must present data in a way that makes it easy for the LLM to transform into a useful answer. So,
                rather than checking whether expected facts showed up in search results, we evaluated end-to-end answer
                quality using blind judges across multiple domains: synthetic multi-graph healthcare and engineering-team
                storylines, the full 10-conversation LoCoMo benchmark*, and a 50-question stratified sample of
                LongMemEval-S. We matched the exact judge models and prompts used in published baselines, tracked true
                prompt-cache write billing, and tested every change in controlled ablations.
              </p>
              <p>
                Testing exposed four major shortcomings in default Graphiti. First, strict fact retrieval hit an ~81%
                accuracy ceiling (no matter how many facts we returned). Graphiti’s entity summaries quietly leaked undated,
                invalidated facts which only confused the answering LLM and inflated costs. Replacing summaries with dated
                facts and episode excerpts lifted LoCoMo from 79.5% to 88.0% while cutting context size by 27%. Second,
                unconfigured ingestion often produced zero-fact episodes where we would expect multiple facts to be found. By
                adding a blind A/B-gated, fieldless Auto-Config we fixed extraction gaps without the ~2× token overhead of
                custom fields. Third, by utilizing an open-source, locally-hosted embedding model we were able to avoid cloud
                embedding round-trips and fees, dropping search latency from 656 ms p95 to ~92–127 ms. Fourth, we weren’t
                being judicious with our LLM calls during ingestion. By combining a rolling 5-episode prompt cache, a
                single-call Joint Extractor with selective low-effort reasoning, and <code>state</code> versus <code>event</code> fact
                protection cut chat ingestion costs by 51.8% of Graphiti’s out of the box baseline and eliminated false
                invalidation of one-off historical events.
              </p>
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
