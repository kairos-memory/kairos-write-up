import './figures.css'

// Section 4.2: system architecture of Kairos, drawn as a system-design diagram.
// Everything inside the dashed boundary runs in one Docker Compose stack on the developer's own
// infrastructure; the LLM provider is the only external service. Two layouts: wide (desktop) and tall (phone).

function Box({ x, y, w, h, t, s, hl, soft }) {
  return (
    <g className={`ar-box${hl ? ' hl' : ''}${soft ? ' soft' : ''}`}>
      <rect x={x} y={y} width={w} height={h} rx="6" />
      <text className="ar-t" x={x + w / 2} y={y + (s ? h / 2 - 4 : h / 2 + 5)} textAnchor="middle">{t}</text>
      {s && <text className="ar-s" x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle">{s}</text>}
    </g>
  )
}

// A database cylinder
function DB({ x, y, w, h, t, s }) {
  const ry = 9
  return (
    <g className="ar-box ar-db">
      <path d={`M${x} ${y + ry} v${h - 2 * ry} a${w / 2} ${ry} 0 0 0 ${w} 0 v${-(h - 2 * ry)}`} />
      <ellipse cx={x + w / 2} cy={y + ry} rx={w / 2} ry={ry} />
      <text className="ar-t" x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle">{t}</text>
      {s && <text className="ar-s" x={x + w / 2} y={y + h / 2 + 22} textAnchor="middle">{s}</text>}
    </g>
  )
}

// id is per-SVG: the wide and tall diagrams each need their own marker, since one of them is always display:none
function Arrow({ d, id, head = true }) {
  return <path className="ar-line" d={d} markerEnd={head ? `url(#${id})` : undefined} />
}

function Defs({ id }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" className="ar-mk" />
      </marker>
    </defs>
  )
}

function Wide() {
  return (
    <svg className="ar-svg ar-wide" viewBox="0 0 1060 520" role="img"
      aria-label="Kairos architecture: AI agents connect through the Python SDK, REST API or MCP server to the Kairos API, which runs Graphiti and uses PostgreSQL, Neo4j and a local embedding model inside one Docker Compose stack, and calls external LLM providers.">
      <Defs id="arw" />
      <text className="ar-k" x="20" y="34">Clients</text>
      <Box x={20} y={60} w={170} h={64} t="AI agents" s="Mark · Ivy · Alex" />
      <Box x={20} y={330} w={170} h={64} t="Developers" s="admins" />

      <text className="ar-k" x="230" y="34">Integrations</text>
      <Box x={230} y={52} w={150} h={40} t="Python SDK" />
      <Box x={230} y={102} w={150} h={40} t="MCP server" />
      <Box x={230} y={152} w={150} h={40} t="REST client" />
      <Arrow id="arw" d="M190 92 H222" />

      {/* your infrastructure */}
      <rect className="ar-bound" x="420" y="16" width="620" height="420" rx="10" />
      <text className="ar-k" x="440" y="44">Your infrastructure · Docker Compose</text>

      <g className="ar-box">
        <rect x="440" y="62" width="250" height="250" rx="6" />
        <text className="ar-t" x="565" y="88" textAnchor="middle">Kairos API</text>
        <text className="ar-s" x="565" y="106" textAnchor="middle">Python</text>
      </g>
      <Box x={458} y={120} w={214} h={36} t="REST endpoints" soft />
      <Box x={458} y={164} w={214} h={36} t="Auth · graph access control" soft />
      <Box x={458} y={208} w={214} h={36} t="Ingestion · retrieval" soft />
      <Box x={458} y={252} w={214} h={44} t="Graphiti" s="temporal graph operations" hl />

      <Arrow id="arw" head={false} d="M380 72 H400 V172 H380" />
      <Arrow id="arw" head={false} d="M380 122 H400" />
      <Arrow id="arw" d="M400 122 H448" />
      <Box x={460} y={360} w={210} h={56} t="Dashboard" s="apps · graphs · access" />
      <Arrow id="arw" d="M190 362 H452" />
      <Arrow id="arw" d="M565 360 V320" />

      <DB x={790} y={58} w={230} h={84} t="PostgreSQL" s="apps · credentials · episodes" />
      <DB x={790} y={176} w={230} h={84} t="Neo4j" s="entities · facts · timestamps" />
      <Box x={790} y={296} w={230} h={56} t="Embedding model" s="runs locally" />
      <Arrow id="arw" d="M690 100 H782" />
      <Arrow id="arw" d="M672 262 C730 262 730 218 782 218" />
      <Arrow id="arw" d="M672 282 C730 282 730 324 782 324" />

      <Box x={790} y={460} w={230} h={50} t="LLM provider" s="external" />
      <Arrow id="arw" d="M680 312 V485 H782" />
    </svg>
  )
}

function Tall() {
  return (
    <svg className="ar-svg ar-tall" viewBox="0 0 360 900" role="img"
      aria-label="Kairos architecture, stacked: AI agents and developers, the SDK, MCP server and REST clients, the Kairos API with Graphiti, PostgreSQL, Neo4j and a local embedding model inside Docker Compose, and an external LLM provider.">
      <Defs id="art" />
      <text className="ar-k" x="10" y="22">Clients</text>
      <Box x={10} y={34} w={165} h={56} t="AI agents" s="Mark · Ivy · Alex" />
      <Box x={185} y={34} w={165} h={56} t="Developers" s="admins" />

      <Box x={10} y={134} w={108} h={36} t="Python SDK" />
      <Box x={126} y={134} w={108} h={36} t="MCP server" />
      <Box x={242} y={134} w={108} h={36} t="REST client" />
      <Arrow id="art" d="M92 90 V126" />
      <Arrow id="art" head={false} d="M64 170 V182 H296 V170" />
      <Arrow id="art" head={false} d="M180 170 V182" />

      <rect className="ar-bound" x="4" y="196" width="340" height="556" rx="10" />
      <text className="ar-k" x="16" y="220">Your infrastructure · Docker Compose</text>
      <Arrow id="art" d="M180 182 V242" />

      <g className="ar-box">
        <rect x="20" y="250" width="320" height="230" rx="6" />
        <text className="ar-t" x="180" y="274" textAnchor="middle">Kairos API</text>
        <text className="ar-s" x="180" y="290" textAnchor="middle">Python</text>
      </g>
      <Box x={36} y={302} w={288} h={34} t="REST endpoints" soft />
      <Box x={36} y={342} w={288} h={34} t="Auth · graph access control" soft />
      <Box x={36} y={382} w={288} h={34} t="Ingestion · retrieval" soft />
      <Box x={36} y={422} w={288} h={44} t="Graphiti" s="temporal graph operations" hl />

      <DB x={20} y={506} w={150} h={84} t="PostgreSQL" s="apps · episodes" />
      <DB x={190} y={506} w={150} h={84} t="Neo4j" s="entities · facts" />
      <Arrow id="art" d="M95 480 V498" />
      <Arrow id="art" d="M265 480 V498" />
      <Box x={20} y={612} w={320} h={50} t="Embedding model" s="runs locally" />
      <Box x={20} y={684} w={250} h={50} t="Dashboard" s="apps · graphs · access" />
      <Arrow id="art" d="M350 62 H356 V709 H278" />
      <Arrow id="art" d="M20 709 H11 V365 H12" />
      <Arrow id="art" d="M180 480 V604" />

      <Box x={60} y={800} w={240} h={52} t="LLM provider" s="external" />
      <Arrow id="art" d="M180 756 V792" />
    </svg>
  )
}

export default function Architecture() {
  return (
    <figure className="mine-fig dg ar">
      <Wide />
      <Tall />
      <figcaption className="ct-caption">
        Everything inside the dashed line runs on your own infrastructure in one Docker Compose stack. Only LLM calls leave it.
      </figcaption>
    </figure>
  )
}
