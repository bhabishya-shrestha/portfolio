import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  HardDrive,
  Laptop,
  Lock,
  Network,
  Play,
  RotateCcw,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Zap,
} from "lucide-react";
import {
  ArchitectureNode,
  type ArchitectureComponent,
} from "./ArchitectureNode";

type GuardrailMode = "standard" | "write-attempt" | "secret-note";

interface TraceStage {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
}

interface ScenarioConfig {
  id: string;
  label: string;
  tier: string;
  tierBadgeClass: string;
  summary: string;
  stages: Record<
    string,
    {
      title: string;
      detail: string;
      payload: string;
    }
  >;
  logs: string[];
}

const TRACE_STAGES: TraceStage[] = [
  {
    id: "gate",
    label: "Device Gate",
    icon: Shield,
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    border: "border-purple-400/20",
  },
  {
    id: "router",
    label: "MCP Router",
    icon: Bot,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    border: "border-blue-400/20",
  },
  {
    id: "memory",
    label: "Memory Context",
    icon: Brain,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/20",
  },
  {
    id: "sandbox",
    label: "Scoped Agent Run",
    icon: Terminal,
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    border: "border-orange-400/20",
  },
  {
    id: "activity",
    label: "Activity & Rating",
    icon: Activity,
    color: "text-sky-400",
    bg: "bg-sky-400/10",
    border: "border-sky-400/20",
  },
];

const SCENARIOS: ScenarioConfig[] = [
  {
    id: "container-audit",
    label: "Container Health Audit",
    tier: "Quick Tier",
    tierBadgeClass: "bg-sky-500/10 text-sky-400 border-sky-500/20",
    summary:
      "Low-cost fast tier inspects container state through a filtered read-only metrics broker instead of mounting the Docker socket.",
    stages: {
      gate: {
        title: "Tailscale Identity + Device Approval Check",
        detail:
          "Request signed by approved laptop identity over encrypted WireGuard tunnel. Caddy enforces device-gate authorization before forwarding.",
        payload:
          "client=approved-laptop | auth=device-gate:ALLOW | route=/mcp/agents",
      },
      router: {
        title: "Task Card Routed to Quick Tier",
        detail:
          "Health audit maps to the fast read-only tier, keeping routine checks cheap while preserving full step logs.",
        payload:
          "lane=quick-audit | tier=quick | read_only=true | target=metrics-broker",
      },
      memory: {
        title: "Load Recent Service Baseline",
        detail:
          "Pulls prior service notes and restart history from the Markdown Memory Vault so the agent spots regressions instead of guessing.",
        payload:
          "vault.search('container health restart threshold') -> 3 service notes loaded",
      },
      sandbox: {
        title: "Query Read-Only Docker Metrics Broker",
        detail:
          "Agent receives sanitized JSON health, uptime, and restart counts from 40+ containers with zero raw socket or host shell mutation.",
        payload:
          "GET /metrics/containers -> 41 healthy | 0 unhealthy | socket_exposed=false",
      },
      activity: {
        title: "Publish Run Card & Await Rating",
        detail:
          "Run summary lands on the private Activity board with job ID, latency, and a quick rating hook for monthly tier review.",
        payload:
          "activity.emit(status='ok', duration='2.4s') -> ready for operator rating",
      },
    },
    logs: [
      "Device Gate verified Tailscale peer + device allowlist",
      "MCP Router matched task to Quick Tier (read-only)",
      "Memory Vault attached 3 prior service baselines",
      "Metrics broker returned 41 container states (no Docker socket)",
      "Activity feed recorded run; ready for rating",
    ],
  },
  {
    id: "repo-review",
    label: "Repo & Config Review",
    tier: "Balanced Tier",
    tierBadgeClass: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    summary:
      "Coding agent reviews configuration diffs against an isolated read-only workspace snapshot and prior architecture decisions.",
    stages: {
      gate: {
        title: "Session Auth & Scoped Token Check",
        detail:
          "Caddy validates Tailscale peer identity and restricts access to the private coding control plane.",
        payload:
          "client=mobile-web | auth=device-gate:ALLOW | scope=repo-snapshot:ro",
      },
      router: {
        title: "Balanced Tier Selected for Multi-File Diff",
        detail:
          "Config validation needs cross-file reasoning, so the router dispatches the balanced tier with explicit read-only bounds.",
        payload:
          "lane=config-review | tier=balanced | workspace=snapshot-ro",
      },
      memory: {
        title: "Hydrate Architecture Decisions",
        detail:
          "Memory MCP injects related decision records covering reverse proxy headers, log rotation, and security policies.",
        payload:
          "vault.context('reverse-proxy-hardening') -> 4 decision links attached",
      },
      sandbox: {
        title: "Static Check on Read-Only Repo Snapshot",
        detail:
          "Agent diffs compose policies and flags missing memory limits or unpinned tags without direct write access to live configs.",
        payload:
          "findings=2 (1 resource cap drift, 1 healthcheck timeout) | host_writes=0",
      },
      activity: {
        title: "Audit Trail Logged for Human Merge",
        detail:
          "Review patch suggestions appear in the shared Coding Hub for human approval before anything touches production.",
        payload:
          "activity.emit(status='reviewed', suggestions=2) -> human approval required",
      },
    },
    logs: [
      "Tailscale client authenticated to private MCP bridge",
      "Balanced Tier selected for multi-file config diff",
      "Loaded 4 architecture decisions from Memory Vault",
      "Inspected read-only snapshot; flagged 2 policy drifts",
      "Posted diff summary to Coding Hub for human review",
    ],
  },
  {
    id: "local-gpu",
    label: "Local GPU Refactor",
    tier: "Local GPU Tier",
    tierBadgeClass: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    summary:
      "Requests that need heavy token throughput or local privacy wake the workstation GPU node on demand over Tailscale for zero API cost.",
    stages: {
      gate: {
        title: "Mesh Peer Verification & Wake Policy",
        detail:
          "Gateway verifies request origin before triggering the on-demand workstation wake sequence across the private mesh.",
        payload:
          "client=laptop-tui | route=/mcp/local-gpu | wol_policy=on-demand",
      },
      router: {
        title: "Route to Local Ollama Inference Lane",
        detail:
          "Router checks GPU node liveness; when asleep, it sends Wake-on-LAN and waits for the local model endpoint to pass health checks.",
        payload:
          "tier=local-gpu | backend=ollama | api_cost=$0.00 | wake_wait=14s",
      },
      memory: {
        title: "Attach Codebase Conventions",
        detail:
          "Memory MCP fetches repo style rules and test expectations so local inference stays consistent with team patterns.",
        payload:
          "vault.read('preferences/coding-style') -> constraints injected",
      },
      sandbox: {
        title: "Run Local Refactor Pass in Sandbox",
        detail:
          "Local GPU handles multi-pass refactoring and draft tests inside an isolated coding session shared across laptop and phone.",
        payload:
          "tokens_local=18,400 | cloud_egress=0 | session=shared-coding-hub",
      },
      activity: {
        title: "Sync Session & Idle Sleep Timer",
        detail:
          "Workstation returns to sleep after the idle window closes while the refactored branch remains synced in the shared Coding Hub.",
        payload:
          "session=persisted | gpu_node=auto-sleep-armed | rating=pending",
      },
    },
    logs: [
      "Device Gate authorized GPU wake request over mesh",
      "Sent Wake-on-LAN; Ollama endpoint healthy in 14s",
      "Injected repo style constraints from Memory Vault",
      "Processed 18.4k tokens locally at $0.00 API spend",
      "Synced Coding Hub state; idle sleep timer armed",
    ],
  },
  {
    id: "memory-consolidation",
    label: "Memory Vault Consolidation",
    tier: "Scheduled Timer",
    tierBadgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    summary:
      "Weekly background timer files inbox notes into canonical project docs while running strict deterministic checks and secret quarantine.",
    stages: {
      gate: {
        title: "Timer Trigger in Non-Root Container",
        detail:
          "Runs locally under a systemd timer against the dedicated Memory Vault mount with zero outbound publish permissions.",
        payload:
          "trigger=weekly-timer | runtime=non-root | network=internal-only",
      },
      router: {
        title: "Propose Target Note & Single Atomic Fact",
        detail:
          "Low-cost model proposes one target Markdown note and a single concise bullet per inbox item rather than rewriting entire files.",
        payload:
          "inbox_items=4 | model=lightweight-proposer | mode=append-only",
      },
      memory: {
        title: "Deterministic Schema & Checksum Validation",
        detail:
          "Python validator verifies the target note exists, checks frontmatter integrity, and avoids overwriting concurrent edits.",
        payload:
          "validator=pass | checksum=verified | target_match=exact",
      },
      sandbox: {
        title: "Secret-Pattern Filter & Append Gate",
        detail:
          "Every proposed line passes regex and entropy checks for tokens, credentials, or private keys before touching canonical Markdown.",
        payload:
          "secret_scan=clean | appended=4 facts | quarantined=0",
      },
      activity: {
        title: "Archive Inbox & Record Audit Note",
        detail:
          "Consolidated notes are indexed by Basic Memory MCP so every future agent session starts with verified up-to-date context.",
        payload:
          "vault_index=rebuilt | inbox_remaining=0 | status=consolidated",
      },
    },
    logs: [
      "Weekly systemd timer scanned 4 pending inbox notes",
      "Proposer mapped each note to a single canonical fact",
      "Validator verified note checksums and frontmatter",
      "Secret-pattern scan passed; appended 4 verified facts",
      "Re-indexed Memory MCP vault for all connected agents",
    ],
  },
];

const GUARDRAIL_OVERRIDES: Record<
  Exclude<GuardrailMode, "standard">,
  {
    blockedAtStage: number;
    badge: string;
    title: string;
    detail: string;
    payload: string;
    logLine: string;
  }
> = {
  "write-attempt": {
    blockedAtStage: 3,
    badge: "Blocked by Read-Only Sandbox",
    title: "Unapproved Host Write Intercepted",
    detail:
      "Agent attempted to edit a production compose file and restart a container directly. The read-only mount and missing Docker socket rejected the syscall before execution.",
    payload:
      "action=write(/compose.yml) -> DENIED (EACCES: read-only sandbox, no docker.sock)",
    logLine:
      "GUARDRAIL BLOCKED: write attempt rejected by read-only agent boundary",
  },
  "secret-note": {
    blockedAtStage: 3,
    badge: "Quarantined by Secret Filter",
    title: "Secret-Shaped Note Held for Human Review",
    detail:
      "Deterministic pre-commit filter detected an API token pattern inside an inbox note. Consolidation skipped automatic filing and placed the item in a human-review queue.",
    payload:
      "scan=TOKEN_PATTERN_MATCH | auto_commit=false | state=HELD_FOR_HUMAN_REVIEW",
    logLine:
      "GUARDRAIL QUARANTINE: secret-shaped note held out of canonical memory",
  },
};

const LESSONS_LEARNED = [
  {
    title: "Read-only sandboxes, zero raw Docker sockets",
    detail:
      "Agents talk to a filtered metrics broker and read-only repo snapshots instead of getting host write access or raw container control.",
  },
  {
    title: "Per-task model tiers backed by run ratings",
    detail:
      "Routine checks stay on fast low-cost models or local GPU inference, and rated runs guide monthly routing updates.",
  },
  {
    title: "Secret-gated Markdown memory across tools",
    detail:
      "Every IDE, terminal, and mobile client shares one Basic Memory MCP vault, while secret-shaped notes are quarantined before filing.",
  },
  {
    title: "Zero-trust device gating by default",
    detail:
      "Private dashboards and MCP bridges sit behind Tailscale, Caddy TLS, and an explicit per-device approval gate.",
  },
];

const ARCH_COMPONENTS: ArchitectureComponent[] = [
  {
    id: "laptop-tui",
    title: "Laptop TUI & IDE",
    desc: "Local CLI & editor MCP clients",
    icon: Laptop,
    category: "client",
  },
  {
    id: "mobile-web",
    title: "Mobile Web Client",
    desc: "Shared session access on phone",
    icon: Smartphone,
    category: "client",
  },
  {
    id: "tailscale",
    title: "Tailscale Mesh",
    desc: "Encrypted WireGuard overlay",
    icon: Network,
    category: "client",
    url: "https://tailscale.com",
  },
  {
    id: "caddy",
    title: "Caddy Reverse Proxy",
    desc: "Internal TLS & route isolation",
    icon: ShieldCheck,
    category: "security",
    url: "https://caddyserver.com",
  },
  {
    id: "device-gate",
    title: "Device Approval Gate",
    desc: "Per-device policy check",
    icon: Lock,
    category: "security",
  },
  {
    id: "crowdsec-falco",
    title: "CrowdSec & Falco",
    desc: "Runtime & edge intrusion guard",
    icon: ShieldAlert,
    category: "security",
    url: "https://www.crowdsec.net",
  },
  {
    id: "agent-mcp",
    title: "Agent Delegation MCP",
    desc: "Multi-CLI read-only dispatch",
    icon: Bot,
    category: "service",
    url: "https://modelcontextprotocol.io",
  },
  {
    id: "model-router",
    title: "Model Router & Activity",
    desc: "Tiered routing + run rating feed",
    icon: GitBranch,
    category: "service",
  },
  {
    id: "memory-vault",
    title: "Memory Vault (MCP)",
    desc: "Persistent Markdown knowledge",
    icon: Brain,
    category: "service",
  },
  {
    id: "coding-hub",
    title: "Shared Coding Hub",
    desc: "Cross-device session server",
    icon: FileCode2,
    category: "service",
  },
  {
    id: "ubuntu-host",
    title: "Ubuntu Server",
    desc: "40+ isolated Docker workloads",
    icon: Server,
    category: "database",
  },
  {
    id: "gpu-node",
    title: "On-Demand GPU Node",
    desc: "Wake-on-request Ollama host",
    icon: Cpu,
    category: "service",
    url: "https://ollama.com",
  },
  {
    id: "postgres-redis",
    title: "PostgreSQL & Redis",
    desc: "Finance, media & app state",
    icon: Database,
    category: "database",
    url: "https://www.postgresql.org",
  },
  {
    id: "metrics-alerts",
    title: "Metrics, Alerts & DR",
    desc: "Netdata, ntfy & verified backups",
    icon: HardDrive,
    category: "database",
  },
];

const ARCH_FLOWS = [
  {
    id: "delegation",
    label: "Agent Delegation (MCP)",
    description:
      "Laptop or mobile requests cross Tailscale, pass Caddy and Device Gate, hit the Agent Delegation MCP, select a tier, and run read-only checks against the Ubuntu Server.",
    path: [
      "laptop-tui",
      "tailscale",
      "caddy",
      "device-gate",
      "agent-mcp",
      "model-router",
      "ubuntu-host",
    ],
  },
  {
    id: "memory",
    label: "Persistent Memory Sync",
    description:
      "Agents and the shared Coding Hub read and append verified Markdown notes in the Memory Vault MCP so context persists across devices and tools.",
    path: [
      "laptop-tui",
      "mobile-web",
      "agent-mcp",
      "memory-vault",
      "coding-hub",
      "ubuntu-host",
    ],
  },
  {
    id: "zero-trust",
    label: "Zero-Trust Edge",
    description:
      "Private web apps and MCP endpoints stay off the public internet behind Tailscale, Caddy TLS, per-device authorization, and CrowdSec/Falco runtime monitoring.",
    path: ["tailscale", "caddy", "device-gate", "crowdsec-falco"],
  },
  {
    id: "local-gpu",
    label: "On-Demand Local GPU",
    description:
      "The router wakes the GPU workstation over Tailscale only when local Ollama inference is needed, then lets it return to sleep when idle.",
    path: [
      "laptop-tui",
      "tailscale",
      "agent-mcp",
      "model-router",
      "coding-hub",
      "gpu-node",
    ],
  },
  {
    id: "observability",
    label: "Observability & DR",
    description:
      "Read-only Docker metrics, Netdata telemetry, and PostgreSQL/Redis backup drills report health alerts via ntfy without exposing privileged control sockets.",
    path: [
      "crowdsec-falco",
      "ubuntu-host",
      "postgres-redis",
      "metrics-alerts",
    ],
  },
];

export default function HomelabExperience() {
  return (
    <div className="w-full space-y-16 py-8">
      <ControlPlaneSimulator />
      <ArchitectureDiagram />
    </div>
  );
}

function ControlPlaneSimulator() {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [guardrail, setGuardrail] = useState<GuardrailMode>("standard");
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [logs, setLogs] = useState<string[]>([
    SCENARIOS[0].logs[0],
  ]);
  const [ratings, setRatings] = useState<{ helpful: number; tuning: number }>({
    helpful: 24,
    tuning: 3,
  });
  const [hasRatedCurrent, setHasRatedCurrent] = useState<boolean>(false);

  const scenario =
    SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0];
  const blockedOverride =
    guardrail === "standard" ? null : GUARDRAIL_OVERRIDES[guardrail];
  const maxStageIndex = blockedOverride
    ? blockedOverride.blockedAtStage
    : TRACE_STAGES.length - 1;

  useEffect(() => {
    if (!isRunning) return;

    if (activeStep >= maxStageIndex) {
      const doneTimer = setTimeout(() => {
        setIsRunning(false);
      }, 650);
      return () => clearTimeout(doneTimer);
    }

    const stepTimer = setTimeout(() => {
      const nextStep = activeStep + 1;
      setActiveStep(nextStep);
      const line =
        blockedOverride && nextStep === blockedOverride.blockedAtStage
          ? blockedOverride.logLine
          : scenario.logs[nextStep];
      if (line) {
        setLogs((prev) => [line, ...prev].slice(0, 6));
      }
    }, 950);

    return () => clearTimeout(stepTimer);
  }, [activeStep, isRunning, maxStageIndex, blockedOverride, scenario.logs]);

  const selectScenario = (nextId: string) => {
    const nextScenario =
      SCENARIOS.find((item) => item.id === nextId) ?? SCENARIOS[0];
    setIsRunning(false);
    setScenarioId(nextId);
    setActiveStep(0);
    setHasRatedCurrent(false);
    setLogs([nextScenario.logs[0]]);
  };

  const selectGuardrail = (nextMode: GuardrailMode) => {
    setIsRunning(false);
    setGuardrail(nextMode);
    if (nextMode === "standard") {
      setActiveStep(0);
      setLogs([scenario.logs[0]]);
      return;
    }
    const override = GUARDRAIL_OVERRIDES[nextMode];
    setActiveStep(override.blockedAtStage);
    setLogs((prev) => [override.logLine, ...prev].slice(0, 6));
  };

  const startTrace = () => {
    setActiveStep(0);
    setHasRatedCurrent(false);
    setLogs([scenario.logs[0]]);
    setIsRunning(true);
  };

  const handleStageClick = (index: number) => {
    if (isRunning) return;
    if (blockedOverride && index > blockedOverride.blockedAtStage) return;
    setActiveStep(index);
  };

  const handleRate = (kind: "helpful" | "tuning") => {
    if (hasRatedCurrent) return;
    setRatings((prev) => ({
      ...prev,
      [kind]: prev[kind] + 1,
    }));
    setHasRatedCurrent(true);
    setLogs((prev) =>
      [
        `Operator rated ${scenario.label} (${scenario.tier}) as "${
          kind === "helpful" ? "Helpful" : "Needs Tuning"
        }"`,
        ...prev,
      ].slice(0, 6),
    );
  };

  const currentStage = TRACE_STAGES[activeStep] ?? TRACE_STAGES[0];
  const isBlockedHere =
    blockedOverride !== null && activeStep === blockedOverride.blockedAtStage;
  const stageDetails = isBlockedHere
    ? {
        title: blockedOverride.title,
        detail: blockedOverride.detail,
        payload: blockedOverride.payload,
      }
    : scenario.stages[currentStage.id];

  return (
    <section className="relative rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/30 p-6 md:p-10 overflow-hidden">
      <div className="space-y-8">
        {/* Header & Run Button */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h3 className="font-display text-2xl font-bold text-[rgb(var(--text-primary))]">
                Multi-Agent MCP Control Plane Simulator
              </h3>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${scenario.tierBadgeClass}`}
              >
                {scenario.tier}
              </span>
            </div>
            <p className="text-sm md:text-base text-[rgb(var(--text-secondary))] max-w-2xl">
              {scenario.summary}
            </p>
          </div>

          <button
            onClick={startTrace}
            disabled={isRunning}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all ${
              isRunning
                ? "bg-[rgb(var(--bg-secondary))] text-[rgb(var(--text-secondary))] cursor-not-allowed border border-[rgb(var(--border))]"
                : "bg-[rgb(var(--accent))] text-white hover:scale-105 shadow-lg shadow-blue-500/20"
            }`}
          >
            {isRunning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                >
                  <Cpu className="h-4 w-4" />
                </motion.div>
                Tracing...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Run Trace
              </>
            )}
          </button>
        </div>

        {/* Workflow Selector + Guardrail Mode Toggles */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))]/60 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))]">
              Workflow:
            </span>
            {SCENARIOS.map((item) => (
              <button
                key={item.id}
                onClick={() => selectScenario(item.id)}
                className={`rounded-lg px-3 py-1.5 text-xs md:text-sm font-medium transition-all ${
                  scenarioId === item.id
                    ? "bg-[rgb(var(--accent))] text-white shadow-sm"
                    : "bg-[rgb(var(--bg-secondary))] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[rgb(var(--border))] pt-3">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))]">
              Guardrail Test:
            </span>
            <button
              onClick={() => selectGuardrail("standard")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                guardrail === "standard"
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "bg-[rgb(var(--bg-secondary))] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] border border-transparent"
              }`}
            >
              Normal Read-Only Run
            </button>
            <button
              onClick={() => selectGuardrail("write-attempt")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                guardrail === "write-attempt"
                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  : "bg-[rgb(var(--bg-secondary))] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] border border-transparent"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Simulate Write Attempt
            </button>
            <button
              onClick={() => selectGuardrail("secret-note")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                guardrail === "secret-note"
                  ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                  : "bg-[rgb(var(--bg-secondary))] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] border border-transparent"
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Simulate Secret-Shaped Note
            </button>
            {guardrail !== "standard" && (
              <button
                onClick={() => selectGuardrail("standard")}
                className="ml-auto inline-flex items-center gap-1 text-xs text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* 5-Stage Pipeline */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {TRACE_STAGES.map((stage, index) => {
            const Icon = stage.icon;
            const isBlockedStage =
              blockedOverride !== null && index === blockedOverride.blockedAtStage;
            const isAfterBlocked =
              blockedOverride !== null && index > blockedOverride.blockedAtStage;
            const isActive = index === activeStep;
            const isCompleted = index < activeStep && !isAfterBlocked;

            return (
              <motion.button
                key={stage.id}
                type="button"
                onClick={() => handleStageClick(index)}
                disabled={isRunning || isAfterBlocked}
                whileHover={{
                  scale: !isRunning && !isAfterBlocked ? 1.02 : 1,
                }}
                className={`relative flex flex-col items-center gap-3 rounded-xl border p-4 text-center transition-all ${
                  isBlockedStage && isActive
                    ? "border-amber-500/60 bg-amber-500/10 ring-1 ring-amber-500/40"
                    : isActive
                      ? "border-[rgb(var(--accent))]/60 bg-[rgb(var(--bg-secondary))] shadow-lg ring-1 ring-[rgb(var(--accent))]/40"
                      : isCompleted
                        ? "border-emerald-500/30 bg-[rgb(var(--bg-primary))]"
                        : "border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))]"
                } ${
                  isAfterBlocked
                    ? "opacity-40 cursor-not-allowed"
                    : !isRunning
                      ? "cursor-pointer hover:bg-[rgb(var(--bg-secondary))]/50"
                      : ""
                }`}
              >
                <div
                  className={`rounded-full p-2.5 border ${
                    isBlockedStage && isActive
                      ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                      : `${stage.bg} ${stage.color} ${stage.border}`
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))]">
                    Step {index + 1}
                  </div>
                  <div className="text-xs md:text-sm font-bold text-[rgb(var(--text-primary))]">
                    {stage.label}
                  </div>
                </div>

                <div className="absolute top-2.5 right-2.5">
                  {isBlockedStage && isActive ? (
                    <ShieldAlert className="h-4 w-4 text-amber-400" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : isActive ? (
                    <motion.div
                      animate={{ scale: [1, 1.25, 1] }}
                      transition={{ repeat: Infinity, duration: 1.4 }}
                      className="h-2 w-2 rounded-full bg-[rgb(var(--accent))]"
                    />
                  ) : null}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Stage Inspector + Under-the-Hood Feed */}
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))] p-5 md:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${scenarioId}-${guardrail}-${activeStep}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[rgb(var(--accent))]">
                    {currentStage.label}
                  </span>
                  {isBlockedHere && blockedOverride && (
                    <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
                      {blockedOverride.badge}
                    </span>
                  )}
                </div>

                <h4 className="text-lg font-bold text-[rgb(var(--text-primary))]">
                  {stageDetails.title}
                </h4>

                <p className="text-sm leading-relaxed text-[rgb(var(--text-secondary))]">
                  {stageDetails.detail}
                </p>

                <div
                  className={`rounded-xl border p-3 font-mono text-xs break-all ${
                    isBlockedHere
                      ? "border-amber-500/30 bg-amber-500/5 text-amber-300"
                      : "border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/60 text-[rgb(var(--text-primary))]"
                  }`}
                >
                  {stageDetails.payload}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Interactive Run Rating Control */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[rgb(var(--border))] pt-4">
              <div className="text-xs text-[rgb(var(--text-secondary))]">
                Routing Feedback Ledger:{" "}
                <span className="font-semibold text-[rgb(var(--text-primary))]">
                  {ratings.helpful} helpful
                </span>{" "}
                /{" "}
                <span className="font-semibold text-[rgb(var(--text-primary))]">
                  {ratings.tuning} tuned
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={hasRatedCurrent}
                  onClick={() => handleRate("helpful")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/50 px-3 py-1.5 text-xs font-medium text-[rgb(var(--text-primary))] hover:border-emerald-500/40 disabled:opacity-50"
                >
                  <ThumbsUp className="h-3.5 w-3.5 text-emerald-400" />
                  Helpful
                </button>
                <button
                  type="button"
                  disabled={hasRatedCurrent}
                  onClick={() => handleRate("tuning")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/50 px-3 py-1.5 text-xs font-medium text-[rgb(var(--text-primary))] hover:border-amber-500/40 disabled:opacity-50"
                >
                  <ThumbsDown className="h-3.5 w-3.5 text-amber-400" />
                  Needs Tuning
                </button>
              </div>
            </div>
          </div>

          {/* Live Activity Feed */}
          <div className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))]/80 p-5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))]">
                Under the hood
              </h4>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                <Zap className="h-3 w-3" />
                Private Activity Feed
              </span>
            </div>
            <p className="mt-1 text-xs text-[rgb(var(--text-secondary))]">
              Auditable event stream emitted for each delegated run.
            </p>
            <ul
              className="mt-4 space-y-2.5 font-mono text-xs"
              aria-live="polite"
            >
              <AnimatePresence initial={false}>
                {logs.map((entry, idx) => (
                  <motion.li
                    layout
                    key={`${entry}-${idx}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: idx === 0 ? 1 : 0.65, x: 0 }}
                    className="flex gap-2 text-[rgb(var(--text-primary))]"
                  >
                    <span className="text-[rgb(var(--accent))]">›</span>
                    <span>{entry}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </div>

        {/* Agentic Engineering Takeaways */}
        <div className="grid gap-3 sm:grid-cols-2">
          {LESSONS_LEARNED.map((lesson) => (
            <div
              key={lesson.title}
              className="flex gap-2.5 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-primary))]/50 p-3.5"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <div>
                <p className="text-sm font-semibold text-[rgb(var(--text-primary))]">
                  {lesson.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--text-secondary))]">
                  {lesson.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ArchitectureDiagram() {
  const [selectedFlow, setSelectedFlow] = useState<string | null>(null);
  const [hoveredComponent, setHoveredComponent] = useState<string | null>(null);

  const activeFlow = ARCH_FLOWS.find((f) => f.id === selectedFlow) ?? null;

  const isNodeHighlighted = (id: string) =>
    hoveredComponent === id || Boolean(activeFlow?.path.includes(id));

  const renderTier = (title: string, ids: string[]) => (
    <div>
      <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[rgb(var(--text-secondary))]">
        {title}
      </h4>
      <div className="flex flex-wrap justify-center gap-3">
        {ids.map((id) => {
          const component = ARCH_COMPONENTS.find((c) => c.id === id);
          if (!component) return null;
          return (
            <ArchitectureNode
              key={id}
              component={component}
              isHighlighted={isNodeHighlighted(id)}
              onHover={setHoveredComponent}
            />
          );
        })}
      </div>
    </div>
  );

  return (
    <section className="space-y-8">
      <div>
        <h3 className="font-display text-2xl font-bold text-[rgb(var(--text-primary))]">
          System Architecture
        </h3>
        <p className="mt-2 max-w-2xl text-[rgb(var(--text-secondary))]">
          A zero-trust homelab and MCP control plane. Filter by data flow or
          hover a node to trace how requests move safely across tiers.
        </p>
      </div>

      {/* Flow Selector Pills */}
      <div className="flex flex-wrap justify-center gap-2">
        <button
          onClick={() => setSelectedFlow(null)}
          className={`rounded-lg px-3.5 py-2 text-xs md:text-sm font-medium transition-all ${
            selectedFlow === null
              ? "bg-[rgb(var(--accent))] text-white shadow-lg shadow-[rgb(var(--accent))]/20"
              : "bg-[rgb(var(--bg-secondary))] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))]"
          }`}
        >
          All Components
        </button>
        {ARCH_FLOWS.map((flow) => (
          <button
            key={flow.id}
            onClick={() => setSelectedFlow(flow.id)}
            className={`rounded-lg px-3.5 py-2 text-xs md:text-sm font-medium transition-all ${
              selectedFlow === flow.id
                ? "bg-[rgb(var(--accent))] text-white shadow-lg shadow-[rgb(var(--accent))]/20"
                : "bg-[rgb(var(--bg-secondary))] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))]"
            }`}
          >
            {flow.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeFlow && (
          <motion.p
            key={activeFlow.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-auto max-w-2xl text-center text-sm text-[rgb(var(--text-secondary))]"
          >
            {activeFlow.description}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Layered Topology */}
      <div className="rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/20 p-5 md:p-8 space-y-4">
        {renderTier("Clients & Mesh", ["laptop-tui", "mobile-web", "tailscale"])}
        <div className="mx-auto h-8 w-0.5 bg-[rgb(var(--border))]" />
        {renderTier("Zero-Trust Edge", [
          "caddy",
          "device-gate",
          "crowdsec-falco",
        ])}
        <div className="mx-auto h-8 w-0.5 bg-[rgb(var(--border))]" />
        {renderTier("MCP Control Plane", [
          "agent-mcp",
          "model-router",
          "memory-vault",
          "coding-hub",
        ])}
        <div className="mx-auto h-8 w-0.5 bg-[rgb(var(--border))]" />
        {renderTier("Compute, Data & Observability", [
          "ubuntu-host",
          "gpu-node",
          "postgres-redis",
          "metrics-alerts",
        ])}
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap gap-4 text-sm justify-center md:justify-start">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500/20 border border-blue-500/50" />
          <span className="text-[rgb(var(--text-secondary))]">
            Clients &amp; Mesh
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-purple-500/20 border border-purple-500/50" />
          <span className="text-[rgb(var(--text-secondary))]">
            Zero-Trust Edge
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500/20 border border-orange-500/50" />
          <span className="text-[rgb(var(--text-secondary))]">
            MCP &amp; Compute Services
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
          <span className="text-[rgb(var(--text-secondary))]">
            Host, Databases &amp; Observability
          </span>
        </div>
      </div>
    </section>
  );
}
