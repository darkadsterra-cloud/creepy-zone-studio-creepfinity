import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Activity,
  Bell,
  Bot,
  Check,
  ChevronRight,
  CircleDot,
  Clock,
  Copy,
  Crown,
  Database,
  Flame,
  Gauge,
  Ghost,
  Gift,
  Headphones,
  Layers,
  Layout,
  Megaphone,
  MessageSquare,
  Mic,
  Music,
  Play,
  Radio,
  RefreshCw,
  Save,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  Timer,
  Trophy,
  User,
  Volume2,
  Wand2,
  Zap,
} from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

const queryClient = new QueryClient();

type Template = {
  id: string;
  name: string;
  family: string;
  description: string;
  trigger: string;
  status: "Live" | "Ready" | "Draft";
  accent: string;
  speed: number;
  intensity: number;
  text: string;
};

type EventLog = {
  id: number;
  user: string;
  type: string;
  detail: string;
  points: number;
  at: string;
};

type Viewer = {
  name: string;
  role: string;
  points: number;
  gifts: number;
  watch: string;
};

type SettingsState = {
  tiktokName: string;
  streamKey: string;
  pointsName: string;
  pointsPerMinute: number;
  subscriberBoost: number;
  levelMultiplier: number;
  obsPort: number;
  ttsVoice: string;
  ttsCost: number;
  queueLimit: number;
  volume: number;
  autoConnect: boolean;
  soundAlerts: boolean;
  modOnlyCommands: boolean;
};

type ActionRule = {
  id: number;
  name: string;
  trigger: string;
  target: string;
  enabled: boolean;
};

type SongRequest = {
  title: string;
  artist: string;
  requestedBy: string;
  cost: number;
  status: "Queued" | "Playing" | "Skipped";
};

type CommandItem = {
  id: number;
  command: string;
  response: string;
  cost: number;
  modOnly: boolean;
  enabled: boolean;
};

type Goal = {
  id: number;
  name: string;
  type: string;
  current: number;
  target: number;
  reward: string;
  enabled: boolean;
};

type Reward = {
  id: number;
  name: string;
  cost: number;
  action: string;
  enabled: boolean;
};

const defaultSettings: SettingsState = {
  tiktokName: "creepfinity_live",
  streamKey: "CZ-OVERLAY-ROOM",
  pointsName: "Souls",
  pointsPerMinute: 12,
  subscriberBoost: 2,
  levelMultiplier: 1.35,
  obsPort: 4455,
  ttsVoice: "Default Voice",
  ttsCost: 50,
  queueLimit: 100,
  volume: 70,
  autoConnect: false,
  soundAlerts: true,
  modOnlyCommands: false,
};

const defaultTemplates: Template[] = [
  { id: "coin-jar", name: "Coin Jar", family: "Gift Overlay", description: "A glass jar that fills with coins when viewers send gifts.", trigger: "Gift", status: "Live", accent: "#ef0019", speed: 6, intensity: 7, text: "Soul Jar" },
  { id: "gift-cannon", name: "Gift Cannon", family: "Gift Overlay", description: "Gift icons shoot across the scene with impact sparks.", trigger: "Gift", status: "Ready", accent: "#b200ff", speed: 8, intensity: 9, text: "Gift Blast" },
  { id: "like-fountain", name: "Like Fountain", family: "Like Overlay", description: "Floating hearts rise from the bottom of the stream.", trigger: "Like", status: "Live", accent: "#ff3366", speed: 7, intensity: 6, text: "Likes Rising" },
  { id: "fading-snow", name: "Fading Snow", family: "Ambient", description: "A dark winter particle layer for chilling stream moments.", trigger: "Timer", status: "Ready", accent: "#d8f3ff", speed: 3, intensity: 5, text: "Silent Snow" },
  { id: "social-rotator", name: "Social Media Rotator", family: "Promotion", description: "Rotates TikTok, YouTube and Discord follow prompts.", trigger: "Timer", status: "Ready", accent: "#ffffff", speed: 5, intensity: 4, text: "Follow Creepfinity" },
  { id: "gift-feed", name: "Gift Feed", family: "Feed", description: "Compact scrolling feed of the latest gifts and senders.", trigger: "Gift", status: "Live", accent: "#00d1ff", speed: 6, intensity: 5, text: "Latest Gifts" },
  { id: "points-animation", name: "Points Animation", family: "Points", description: "Point amounts float beside active viewers.", trigger: "Points", status: "Ready", accent: "#ffcc00", speed: 6, intensity: 6, text: "Souls Added" },
  { id: "user-info", name: "User Info Screen", family: "Command", description: "Shows profile, level and balance for a viewer.", trigger: "Chat Command", status: "Ready", accent: "#25f4ee", speed: 4, intensity: 5, text: "User Profile" },
  { id: "command-info", name: "Command Info Screen", family: "Command", description: "Displays command response results on stream.", trigger: "Chat Command", status: "Draft", accent: "#ff2a2a", speed: 4, intensity: 4, text: "Command Result" },
  { id: "inventory-shelf", name: "Inventory Shelf", family: "Interactive", description: "Shows inventory items unlocked by stream actions.", trigger: "Action", status: "Ready", accent: "#a4ff00", speed: 5, intensity: 6, text: "Inventory" },
  { id: "top-gifters", name: "Top Gifters", family: "Ranking", description: "A ranked list of the strongest supporters.", trigger: "Gift", status: "Live", accent: "#ffd166", speed: 4, intensity: 6, text: "Top Gifters" },
  { id: "ranking-list", name: "Ranking List", family: "Ranking", description: "Live leaderboard based on points, gifts or likes.", trigger: "Points", status: "Ready", accent: "#ff0055", speed: 4, intensity: 5, text: "Dark Ranking" },
  { id: "points-drop", name: "Points Drop", family: "Mini Game", description: "Coins drop into the scene and viewers collect them.", trigger: "Timer", status: "Ready", accent: "#f7b801", speed: 8, intensity: 8, text: "Points Drop" },
  { id: "timer", name: "Timer", family: "Utility", description: "A clean countdown timer for missions and games.", trigger: "Manual", status: "Ready", accent: "#ffffff", speed: 2, intensity: 3, text: "00:60" },
  { id: "song-request", name: "Song Request", family: "Music", description: "Displays queued tracks and requester names.", trigger: "Song", status: "Ready", accent: "#1db954", speed: 5, intensity: 4, text: "Now Playing" },
  { id: "viewer-count", name: "Viewer Count", family: "Stats", description: "Shows current TikTok live viewers in a compact widget.", trigger: "Viewer Update", status: "Ready", accent: "#25f4ee", speed: 3, intensity: 3, text: "TikTok Viewers" },
  { id: "stream-buddies", name: "Stream Buddies", family: "Mini Game", description: "Tiny characters run across the screen with viewer names.", trigger: "Gift", status: "Draft", accent: "#7c3aed", speed: 9, intensity: 7, text: "Stream Buddies" },
  { id: "wheel-fortune", name: "Wheel of Fortune", family: "Mini Game", description: "Spin wheel for giveaways, punishments and rewards.", trigger: "Command", status: "Live", accent: "#00c2ff", speed: 7, intensity: 6, text: "Spin Fate" },
];

const defaultViewers: Viewer[] = [
  { name: "NightCaller", role: "Moderator", points: 9240, gifts: 41, watch: "3h 20m" },
  { name: "RedStatic", role: "Subscriber", points: 8050, gifts: 30, watch: "2h 44m" },
  { name: "AshenSignal", role: "Viewer", points: 6125, gifts: 18, watch: "1h 58m" },
  { name: "VantaRose", role: "Subscriber", points: 5940, gifts: 16, watch: "2h 10m" },
  { name: "CryptByte", role: "Viewer", points: 4700, gifts: 12, watch: "1h 12m" },
  { name: "MothFrame", role: "Viewer", points: 3890, gifts: 8, watch: "56m" },
  { name: "ZeroDy", role: "Owner", points: 123456, gifts: 99, watch: "Admin" },
];

const defaultActions: ActionRule[] = [
  { id: 1, name: "Rose Gift Burst", trigger: "Gift: Rose", target: "Gift Cannon", enabled: true },
  { id: 2, name: "Every 500 Likes", trigger: "Like Milestone", target: "Like Fountain", enabled: true },
  { id: 3, name: "Chat Spin Command", trigger: "!spin", target: "Wheel of Fortune", enabled: true },
  { id: 4, name: "Subscriber Entrance", trigger: "Subscriber Join", target: "User Info Screen", enabled: false },
];

const defaultSongs: SongRequest[] = [
  { title: "River", artist: "Eminem", requestedBy: "NightCaller", cost: 75, status: "Playing" },
  { title: "Hello", artist: "Pop Smoke", requestedBy: "RedStatic", cost: 50, status: "Queued" },
  { title: "Stay", artist: "The Kid Laroi", requestedBy: "CryptByte", cost: 50, status: "Queued" },
];

const defaultCommands: CommandItem[] = [
  { id: 1, command: "!help", response: "Shows all available Creepfinity commands.", cost: 0, modOnly: false, enabled: true },
  { id: 2, command: "!points", response: "Displays viewer soul balance.", cost: 0, modOnly: false, enabled: true },
  { id: 3, command: "!send", response: "Transfers souls to another viewer.", cost: 10, modOnly: false, enabled: true },
  { id: 4, command: "!spin", response: "Spins the Wheel of Fortune overlay.", cost: 25, modOnly: false, enabled: true },
  { id: 5, command: "!song", response: "Adds a song request to the queue.", cost: 50, modOnly: false, enabled: true },
  { id: 6, command: "!rank", response: "Shows the live ranking widget.", cost: 0, modOnly: false, enabled: true },
  { id: 7, command: "!profile", response: "Shows viewer info screen.", cost: 0, modOnly: false, enabled: true },
];

const defaultGoals: Goal[] = [
  { id: 1, name: "Rose Ritual", type: "Gifts", current: 72, target: 100, reward: "Trigger Gift Cannon", enabled: true },
  { id: 2, name: "Like Portal", type: "Likes", current: 2800, target: 5000, reward: "Run Like Fountain", enabled: true },
  { id: 3, name: "Soul Bank", type: "Points", current: 161401, target: 200000, reward: "Drop bonus points", enabled: true },
  { id: 4, name: "Follower Séance", type: "Follows", current: 41, target: 75, reward: "Play Dark Bell", enabled: false },
];

const defaultRewards: Reward[] = [
  { id: 1, name: "Trigger Scare", cost: 150, action: "Play Creepy Whisper and flash overlay", enabled: true },
  { id: 2, name: "Spin Fate", cost: 250, action: "Open Wheel of Fortune", enabled: true },
  { id: 3, name: "Drop Souls", cost: 300, action: "Start Points Drop mini game", enabled: true },
  { id: 4, name: "Song Skip Vote", cost: 500, action: "Mark current song for skip vote", enabled: false },
];

const eventTypes = ["Gift", "Like", "Share", "Follow", "Subscribe", "Command", "Song", "TTS", "Sound", "Points", "Timer", "Manual"];

function useLocalStorage<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  });

  const update = (next: T | ((previous: T) => T)) => {
    setValue((previous) => {
      const resolved = typeof next === "function" ? (next as (previous: T) => T)(previous) : next;
      localStorage.setItem(key, JSON.stringify(resolved));
      return resolved;
    });
  };

  return [value, update] as const;
}

function nowLabel() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function shellUrl(id: string) {
  const base = `${window.location.origin}${import.meta.env.BASE_URL}`.replace(/\/$/, "");
  return `${base}/overlay/${id}?source=obs`;
}

function PageTitle({ title, eyebrow, children }: { title: string; eyebrow: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-3 border-b border-red-950/60 pb-5 xl:flex-row xl:items-end xl:justify-between">
      <div>
        <p className="mb-2 text-[10px] font-black uppercase tracking-[0.5em] text-red-500/80">{eyebrow}</p>
        <h1 className="font-display text-3xl font-black uppercase tracking-[0.12em] text-white drop-shadow-[0_0_18px_rgba(255,0,30,0.35)] md:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

function Panel({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`cz-panel ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-black uppercase tracking-[0.18em] text-zinc-100">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm leading-6 text-zinc-500">{subtitle}</p> : null}
        </div>
        <CircleDot className="mt-1 h-4 w-4 text-red-500" />
      </div>
      {children}
    </section>
  );
}

function Button({ children, onClick, variant = "primary", className = "", type = "button" }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "danger" | "steel"; className?: string; type?: "button" | "submit" }) {
  return (
    <button type={type} onClick={onClick} className={`cz-button cz-button-${variant} ${className}`}>
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-2 text-xs font-bold uppercase tracking-[0.22em] text-zinc-500">
      {label}
      {children}
    </label>
  );
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`cz-input ${props.className ?? ""}`} />;
}

function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`cz-input ${props.className ?? ""}`} />;
}

function Sidebar() {
  const [location] = useLocation();
  const items = [
    { href: "/", icon: Gauge, label: "Start" },
    { href: "/studio", icon: SlidersHorizontal, label: "Studio" },
    { href: "/setup", icon: Settings, label: "Setup" },
    { href: "/overlays", icon: Layout, label: "Overlays" },
    { href: "/actions", icon: Zap, label: "Actions" },
    { href: "/sounds", icon: Volume2, label: "Sounds" },
    { href: "/chat", icon: MessageSquare, label: "Chat" },
    { href: "/points", icon: Trophy, label: "Points" },
    { href: "/song", icon: Headphones, label: "Song" },
    { href: "/tts", icon: Mic, label: "TTS" },
    { href: "/goals", icon: Target, label: "Goals" },
    { href: "/store", icon: ShoppingBag, label: "Store" },
    { href: "/templates", icon: Layers, label: "Templates" },
    { href: "/admin", icon: Shield, label: "Admin" },
  ];

  return (
    <aside className="flex h-full w-[272px] shrink-0 flex-col border-r border-red-950/70 bg-black/70 backdrop-blur-xl">
      <div className="flex items-center gap-3 border-b border-red-950/70 px-5 py-5">
        <div className="grid h-11 w-11 place-items-center rounded-full border border-red-600/60 bg-red-950/40 shadow-[0_0_28px_rgba(220,0,30,0.35)]">
          <Ghost className="h-6 w-6 text-red-400" />
        </div>
        <div>
          <p className="font-display text-lg font-black uppercase tracking-[0.15em] text-white">Creepfinity</p>
          <p className="text-[10px] uppercase tracking-[0.35em] text-red-500">Stream Tool</p>
        </div>
      </div>
      <div className="border-b border-red-950/70 p-4">
        <div className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-zinc-500">
          <Search className="h-4 w-4" />
          <span className="text-xs uppercase tracking-[0.22em]">Search modules</span>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map((item) => {
          const active = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`cz-nav ${active ? "cz-nav-active" : ""}`}>
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
              {active ? <ChevronRight className="ml-auto h-4 w-4" /> : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-red-950/70 p-4 text-xs text-zinc-500">
        <div className="mb-2 flex items-center justify-between">
          <span className="uppercase tracking-[0.22em]">Connection</span>
          <span className="text-red-400">Demo Live</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-zinc-900">
          <div className="h-full w-3/4 bg-gradient-to-r from-red-800 via-red-500 to-white" />
        </div>
      </div>
    </aside>
  );
}

function TopBar({ resetDemo }: { settings: SettingsState; resetDemo: () => void }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-red-950/60 bg-zinc-950/70 px-5 backdrop-blur-xl">
      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-zinc-500">
        <Radio className="h-4 w-4 text-red-500" />
        <span>Creepfinity Live</span>
        <span className="rounded border border-red-900/70 px-2 py-1 text-red-400">Simulator</span>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={resetDemo}><RefreshCw className="h-4 w-4" /> Reset demo</Button>
        <Link href="/admin" className="grid h-9 w-9 place-items-center rounded-full border border-zinc-800 bg-zinc-900"><User className="h-4 w-4 text-zinc-400" /></Link>
      </div>
    </header>
  );
}

function OverlayVisual({ template, burst }: { template: Template; burst: number }) {
  const color = template.accent;
  const style = { "--accent": color, "--speed": `${Math.max(2, 11 - template.speed)}s`, "--burst": burst } as React.CSSProperties;

  if (template.id === "coin-jar") {
    return <div className="overlay-stage" style={style}><div className="jar"><span>{template.text}</span><i /><i /><i /><i /></div><p className="overlay-caption">Test User sent Rose x10</p></div>;
  }
  if (template.id === "wheel-fortune") {
    return <div className="overlay-stage" style={style}><div className="wheel"><b /><span>{template.text}</span></div><p className="overlay-caption">Spin result: Haunted Bonus</p></div>;
  }
  if (template.id === "timer") {
    return <div className="overlay-stage" style={style}><div className="timer-box">00:{String(60 - (burst % 60)).padStart(2, "0")}</div><p className="overlay-caption">Countdown widget</p></div>;
  }
  if (template.id === "top-gifters" || template.id === "ranking-list") {
    return <div className="overlay-stage" style={style}><div className="rank-widget"><strong>{template.text}</strong><span>1. NightCaller 9240</span><span>2. RedStatic 8050</span><span>3. AshenSignal 6125</span></div></div>;
  }
  if (template.id === "song-request") {
    return <div className="overlay-stage" style={style}><div className="song-card"><Music className="h-8 w-8" /><div><strong>River</strong><span>Eminem requested by NightCaller</span></div></div></div>;
  }
  return (
    <div className="overlay-stage" style={style}>
      <div className="particle-field">
        {Array.from({ length: Math.max(8, template.intensity * 3) }).map((_, index) => <span key={`${burst}-${index}`} style={{ left: `${(index * 17) % 96}%`, animationDelay: `${(index % 8) * 0.13}s` }} />)}
      </div>
      <div className="glow-title">{template.text}</div>
      <p className="overlay-caption">{template.name} triggered by {template.trigger}</p>
    </div>
  );
}

function Dashboard({ templates, events, viewers, settings, simulate, selected, setSelected }: AppStateProps) {
  const liveTemplates = templates.filter((template) => template.status === "Live").length;
  const totalPoints = viewers.reduce((sum, viewer) => sum + viewer.points, 0);
  const activeTemplate = templates.find((template) => template.id === selected) ?? templates[0];

  return (
    <main className="page-wrap">
      <PageTitle title="Control Room" eyebrow="Start / Dashboard">
        <Button onClick={() => simulate("Gift")}><Play className="h-4 w-4" /> Start test event</Button>
      </PageTitle>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-5 md:grid-cols-3">
          <Panel title="Stream State"><Metric icon={Activity} label="Demo connection" value="Online" tone="red" /></Panel>
          <Panel title="Templates"><Metric icon={Layers} label="Live widgets" value={String(liveTemplates)} tone="violet" /></Panel>
          <Panel title="Points"><Metric icon={Trophy} label={`Total ${settings.pointsName}`} value={totalPoints.toLocaleString()} tone="gold" /></Panel>
        </div>
        <Panel title="Live overlay preview" subtitle="Select any template and test a stream event." className="dashboard-preview-panel">
          <OverlayVisual template={activeTemplate} burst={events.length} />
        </Panel>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_420px]">
        <Panel title="Latest and greatest" subtitle="Fast access to the core stream automation areas.">
          <div className="grid gap-3 md:grid-cols-2">
            {["Connect TikTok live simulator", "Customize OBS overlay URLs", "Create event actions and timers", "Enable TTS and sound alerts", "Manage points economy", "Goals and redemption store", "Review song requests", "Admin locked control center"].map((item) => <div key={item} className="feature-row"><Check className="h-4 w-4 text-red-400" />{item}</div>)}
          </div>
        </Panel>
        <Panel title="Quick template launcher">
          <div className="space-y-2">
            {templates.slice(0, 7).map((template) => (
              <button key={template.id} onClick={() => setSelected(template.id)} className={`launcher ${selected === template.id ? "launcher-active" : ""}`}>
                <span style={{ background: template.accent }} />{template.name}<small>{template.trigger}</small>
              </button>
            ))}
          </div>
        </Panel>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel title="Live channel" subtitle="Simulated activity feed for testing overlays before real connection.">
          <EventTable events={events} />
        </Panel>
        <Panel title="Top supporters" subtitle="Ranking is updated when test events are fired.">
          <ViewerTable viewers={viewers} />
        </Panel>
      </div>
    </main>
  );
}

function Metric({ icon: Icon, label, value, tone }: { icon: typeof Activity; label: string; value: string; tone: string }) {
  return <div className={`metric metric-${tone}`}><Icon className="h-7 w-7" /><span>{label}</span><strong>{value}</strong></div>;
}

function StudioPage({ settings, templates, actions, events, viewers, goals, rewards, simulate, selected, setSelected }: AppStateProps) {
  const activeTemplate = templates.find((template) => template.id === selected) ?? templates[0];
  const enabledActions = actions.filter((rule) => rule.enabled).length;
  const enabledRewards = rewards.filter((reward) => reward.enabled).length;

  return (
    <main className="page-wrap">
      <PageTitle title="Creepfinity Studio" eyebrow="Studio / Live control">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => simulate("Gift")}><Gift className="h-4 w-4" /> Fire gift</Button>
          <Button variant="steel" onClick={() => simulate("Command")}><Bot className="h-4 w-4" /> Fire command</Button>
        </div>
      </PageTitle>
      <div className="grid gap-5 xl:grid-cols-[1fr_430px]">
        <div className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-4">
            <Panel title="Live status"><Metric icon={Radio} label="Room" value="Online" tone="red" /></Panel>
            <Panel title="Actions"><Metric icon={Zap} label="Enabled" value={String(enabledActions)} tone="violet" /></Panel>
            <Panel title="Rewards"><Metric icon={ShoppingBag} label="Available" value={String(enabledRewards)} tone="gold" /></Panel>
            <Panel title="Users"><Metric icon={User} label="Tracked" value={String(viewers.length)} tone="red" /></Panel>
          </div>
          <Panel title="Event router" subtitle="Tikfinity-style live event matrix. Test any signal and watch it enter the activity feed.">
            <div className="event-button-grid">
              {eventTypes.map((type) => <Button key={type} variant={type === "Gift" ? "primary" : "steel"} onClick={() => simulate(type)}>{type}</Button>)}
            </div>
          </Panel>
          <Panel title="Automation pipeline" subtitle="Enabled rules are matched against gifts, likes, follows, commands and timers.">
            <div className="module-grid">
              {actions.map((rule) => <div key={rule.id} className="module-card"><div><strong>{rule.name}</strong><span>{rule.trigger} → {rule.target}</span></div><b>{rule.enabled ? "Active" : "Off"}</b></div>)}
            </div>
          </Panel>
        </div>
        <div className="space-y-5">
          <Panel title="Current OBS widget" subtitle={shellUrl(activeTemplate.id)}>
            <OverlayVisual template={activeTemplate} burst={events.length} />
            <div className="mt-4 grid gap-2">
              <SelectInput value={selected} onChange={(event) => setSelected(event.target.value)}>{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</SelectInput>
              <Button variant="steel" onClick={() => navigator.clipboard?.writeText(shellUrl(activeTemplate.id))}><Copy className="h-4 w-4" /> Copy browser source</Button>
            </div>
          </Panel>
          <Panel title="Live feed" subtitle={`${settings.tiktokName} simulator activity.`}>
            <EventTable events={events.slice(0, 5)} />
          </Panel>
        </div>
      </div>
    </main>
  );
}

function SetupPage({ settings, setSettings, savePing }: AppStateProps) {
  return (
    <main className="page-wrap">
      <PageTitle title="Setup" eyebrow="Setup / Accounts" />
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="TikTok live account" subtitle="Demo connector stores your target account and stream key locally.">
          <div className="grid gap-4">
            <Field label="Account username"><TextInput value={settings.tiktokName} onChange={(event) => setSettings({ ...settings, tiktokName: event.target.value })} /></Field>
            <Field label="Stream room key"><TextInput value={settings.streamKey} onChange={(event) => setSettings({ ...settings, streamKey: event.target.value })} /></Field>
            <div className="toggle-line"><span>Auto connect on startup</span><input type="checkbox" checked={settings.autoConnect} onChange={(event) => setSettings({ ...settings, autoConnect: event.target.checked })} /></div>
            <Button onClick={savePing}><Radio className="h-4 w-4" /> Test connection</Button>
          </div>
        </Panel>
        <Panel title="Points system" subtitle="Configure the reward economy used by commands and mini games.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Currency name"><TextInput value={settings.pointsName} onChange={(event) => setSettings({ ...settings, pointsName: event.target.value })} /></Field>
            <Field label="Points per minute"><TextInput type="number" value={settings.pointsPerMinute} onChange={(event) => setSettings({ ...settings, pointsPerMinute: Number(event.target.value) })} /></Field>
            <Field label="Subscriber boost"><TextInput type="number" value={settings.subscriberBoost} onChange={(event) => setSettings({ ...settings, subscriberBoost: Number(event.target.value) })} /></Field>
            <Field label="Level multiplier"><TextInput type="number" step="0.05" value={settings.levelMultiplier} onChange={(event) => setSettings({ ...settings, levelMultiplier: Number(event.target.value) })} /></Field>
          </div>
        </Panel>
        <Panel title="OBS connection" subtitle="Use these values when you wire a real OBS websocket connection later.">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Host"><TextInput value="127.0.0.1" readOnly /></Field>
            <Field label="Port"><TextInput type="number" value={settings.obsPort} onChange={(event) => setSettings({ ...settings, obsPort: Number(event.target.value) })} /></Field>
            <Field label="Status"><TextInput value="Simulator Ready" readOnly /></Field>
          </div>
        </Panel>
        <Panel title="Import export" subtitle="Copy this profile into another browser or reset it anytime.">
          <div className="grid gap-3">
            <pre className="data-block">{JSON.stringify(settings, null, 2)}</pre>
            <Button onClick={savePing} variant="steel"><Save className="h-4 w-4" /> Save setup profile</Button>
          </div>
        </Panel>
      </div>
    </main>
  );
}

function OverlaysPage({ templates, setTemplates, selected, setSelected, events, simulate }: AppStateProps) {
  const template = templates.find((item) => item.id === selected) ?? templates[0];
  const updateTemplate = (patch: Partial<Template>) => setTemplates(templates.map((item) => item.id === template.id ? { ...item, ...patch } : item));
  const copy = () => navigator.clipboard?.writeText(shellUrl(template.id));

  return (
    <main className="page-wrap">
      <PageTitle title="Overlay Gallery" eyebrow="Overlays / Ready templates"><Button onClick={() => simulate(template.trigger)}><Wand2 className="h-4 w-4" /> Test selected</Button></PageTitle>
      <div className="grid gap-5 xl:grid-cols-[1fr_440px]">
        <div className="grid gap-4 md:grid-cols-2">
          {templates.map((item) => <TemplateCard key={item.id} template={item} active={item.id === selected} onPick={() => setSelected(item.id)} onCopy={() => navigator.clipboard?.writeText(shellUrl(item.id))} />)}
        </div>
        <div className="space-y-5 xl:sticky xl:top-5 xl:self-start">
          <Panel title="Live preview" subtitle={shellUrl(template.id)}>
            <OverlayVisual template={template} burst={events.length} />
            <div className="mt-4 flex flex-wrap gap-2"><Button onClick={copy} variant="steel"><Copy className="h-4 w-4" /> Copy URL</Button><Button onClick={() => simulate(template.trigger)}><Sparkles className="h-4 w-4" /> Trigger</Button></div>
          </Panel>
          <Panel title="Customize selected">
            <div className="grid gap-4">
              <Field label="Display text"><TextInput value={template.text} onChange={(event) => updateTemplate({ text: event.target.value })} /></Field>
              <Field label="Accent color"><TextInput type="color" value={template.accent} onChange={(event) => updateTemplate({ accent: event.target.value })} /></Field>
              <Field label="Animation speed"><input className="cz-range" type="range" min="1" max="10" value={template.speed} onChange={(event) => updateTemplate({ speed: Number(event.target.value) })} /></Field>
              <Field label="Intensity"><input className="cz-range" type="range" min="1" max="10" value={template.intensity} onChange={(event) => updateTemplate({ intensity: Number(event.target.value) })} /></Field>
              <Field label="Status"><SelectInput value={template.status} onChange={(event) => updateTemplate({ status: event.target.value as Template["status"] })}><option>Live</option><option>Ready</option><option>Draft</option></SelectInput></Field>
            </div>
          </Panel>
        </div>
      </div>
    </main>
  );
}

function TemplateCard({ template, active, onPick, onCopy }: { template: Template; active: boolean; onPick: () => void; onCopy: () => void }) {
  return (
    <article className={`template-card ${active ? "template-card-active" : ""}`} onClick={onPick}>
      <div className="template-preview" style={{ borderColor: template.accent }}><OverlayVisual template={template} burst={template.speed} /></div>
      <div className="p-4">
        <div className="mb-2 flex items-start justify-between gap-3"><div><h3>{template.name}</h3><p>{template.family}</p></div><span className="status-pill">{template.status}</span></div>
        <p className="mb-4 text-sm leading-6 text-zinc-500">{template.description}</p>
        <div className="flex gap-2"><Button variant="ghost" className="flex-1">Customize</Button><Button onClick={onCopy} variant="steel"><Copy className="h-4 w-4" /></Button></div>
      </div>
    </article>
  );
}

function ActionsPage({ actions, setActions, templates, simulate, events }: AppStateProps) {
  const [name, setName] = useState("New horror burst");
  const [trigger, setTrigger] = useState("Gift");
  const [target, setTarget] = useState("Gift Cannon");
  const add = () => setActions([...actions, { id: Date.now(), name, trigger, target, enabled: true }]);
  return (
    <main className="page-wrap"><PageTitle title="Actions & Events" eyebrow="Actions / Automation"><Button onClick={add}><Zap className="h-4 w-4" /> Create action</Button></PageTitle>
      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <Panel title="Action rules" subtitle="Deliver overlay, sound and scene reactions from live triggers.">
          <div className="mb-4 grid gap-3 md:grid-cols-[1fr_150px_180px_140px]">
            <TextInput value={name} onChange={(event) => setName(event.target.value)} />
            <SelectInput value={trigger} onChange={(event) => setTrigger(event.target.value)}>{eventTypes.map((type) => <option key={type}>{type}</option>)}</SelectInput>
            <SelectInput value={target} onChange={(event) => setTarget(event.target.value)}>{templates.map((template) => <option key={template.id}>{template.name}</option>)}</SelectInput>
            <Button onClick={add}>Add rule</Button>
          </div>
          <div className="table-scroll"><table className="cz-table"><thead><tr><th>Enabled</th><th>Name</th><th>Trigger</th><th>Target</th><th>Test</th></tr></thead><tbody>{actions.map((rule) => <tr key={rule.id}><td><input type="checkbox" checked={rule.enabled} onChange={(event) => setActions(actions.map((item) => item.id === rule.id ? { ...item, enabled: event.target.checked } : item))} /></td><td>{rule.name}</td><td>{rule.trigger}</td><td>{rule.target}</td><td><button onClick={() => simulate(rule.trigger)}>Run</button></td></tr>)}</tbody></table></div>
        </Panel>
        <Panel title="Event simulator" subtitle="Fire test signals without connecting a live account.">
          <div className="event-button-grid">{eventTypes.map((type) => <Button key={type} variant="steel" onClick={() => simulate(type)}>{type}</Button>)}</div>
          <div className="mt-5"><EventTable events={events.slice(0, 6)} /></div>
        </Panel>
      </div>
    </main>
  );
}

function SoundsPage({ settings, setSettings, simulate }: AppStateProps) {
  const sounds = ["Rose Boom Sound", "Buzzer", "GG Bro", "Bruh", "Heart On", "Creepy Whisper", "Static Hit", "Dark Bell"];
  return <main className="page-wrap"><PageTitle title="Sound Alerts" eyebrow="Sounds / Alerts" /><div className="grid gap-5 xl:grid-cols-2"><Panel title="Alert library" subtitle="Built-in sound slots ready for action rules."><div className="sound-grid">{sounds.map((sound) => <button key={sound} onClick={() => simulate("Sound")}><Volume2 className="h-5 w-5" /><span>{sound}</span><small>Click to test</small></button>)}</div></Panel><Panel title="Queue settings"><div className="grid gap-4"><div className="toggle-line"><span>Sound alerts enabled</span><input type="checkbox" checked={settings.soundAlerts} onChange={(event) => setSettings({ ...settings, soundAlerts: event.target.checked })} /></div><Field label="Maximum queue length"><TextInput type="number" value={settings.queueLimit} onChange={(event) => setSettings({ ...settings, queueLimit: Number(event.target.value) })} /></Field><Field label="Master volume"><input className="cz-range" type="range" min="0" max="100" value={settings.volume} onChange={(event) => setSettings({ ...settings, volume: Number(event.target.value) })} /></Field><Button onClick={() => simulate("Sound")}>Test queue</Button></div></Panel></div></main>;
}

function ChatPage({ settings, setSettings, commands, setCommands, simulate }: AppStateProps) {
  const [command, setCommand] = useState("!scare");
  const [response, setResponse] = useState("A scare has been triggered.");
  const add = () => setCommands([...commands, { id: Date.now(), command, response, cost: 100, modOnly: settings.modOnlyCommands, enabled: true }]);
  return <main className="page-wrap"><PageTitle title="Chat Commands" eyebrow="Chat / Commands"><Button onClick={add}><MessageSquare className="h-4 w-4" /> Add command</Button></PageTitle><div className="grid gap-5 xl:grid-cols-[1fr_420px]"><Panel title="Command center" subtitle="Tikfinity-style command editor with cost, permissions and responses."><div className="space-y-3">{commands.map((item) => <div key={item.id} className="command-row command-row-wide"><input type="checkbox" checked={item.enabled} onChange={(event) => setCommands(commands.map((entry) => entry.id === item.id ? { ...entry, enabled: event.target.checked } : entry))} /><strong>{item.command}</strong><TextInput value={item.response} onChange={(event) => setCommands(commands.map((entry) => entry.id === item.id ? { ...entry, response: event.target.value } : entry))} /><span>{item.cost} souls</span><Button variant="steel" onClick={() => simulate("Command")}>Test</Button></div>)}</div></Panel><Panel title="Create custom command"><div className="toggle-line"><span>Moderator-only custom commands</span><input type="checkbox" checked={settings.modOnlyCommands} onChange={(event) => setSettings({ ...settings, modOnlyCommands: event.target.checked })} /></div><div className="mt-5 grid gap-3"><Field label="Command"><TextInput value={command} onChange={(event) => setCommand(event.target.value)} /></Field><Field label="Response text"><TextInput value={response} onChange={(event) => setResponse(event.target.value)} /></Field><Button onClick={add}>Save custom command</Button></div></Panel></div></main>;
}

function PointsPage({ viewers, events, settings }: AppStateProps) {
  return <main className="page-wrap"><PageTitle title="User & Points" eyebrow="Points / Economy" /><div className="grid gap-5 xl:grid-cols-[420px_1fr]"><Panel title="Leaderboard" subtitle={`Balances use ${settings.pointsName}.`}><ViewerTable viewers={viewers} /></Panel><Panel title="Transactions"><EventTable events={events} /></Panel></div></main>;
}

function GoalsPage({ goals, setGoals, simulate }: AppStateProps) {
  const advance = (goal: Goal) => setGoals(goals.map((item) => item.id === goal.id ? { ...item, current: Math.min(item.target, item.current + Math.ceil(item.target * 0.08)) } : item));
  return <main className="page-wrap"><PageTitle title="Live Goals" eyebrow="Goals / Progress"><Button onClick={() => simulate("Goal")}><Target className="h-4 w-4" /> Test goal event</Button></PageTitle><Panel title="Goal widgets" subtitle="Build gift, like, follow and points goals that can be shown in OBS."><div className="goal-grid">{goals.map((goal) => { const pct = Math.min(100, Math.round((goal.current / goal.target) * 100)); return <div key={goal.id} className="goal-card"><div className="flex items-start justify-between gap-3"><div><h3>{goal.name}</h3><p>{goal.type} goal · {goal.reward}</p></div><span>{pct}%</span></div><div className="progress-track"><i style={{ width: `${pct}%` }} /></div><div className="flex flex-wrap gap-2"><Button variant="steel" onClick={() => advance(goal)}>Add progress</Button><Button variant="ghost" onClick={() => setGoals(goals.map((item) => item.id === goal.id ? { ...item, enabled: !item.enabled } : item))}>{goal.enabled ? "Live" : "Paused"}</Button></div></div>; })}</div></Panel></main>;
}

function StorePage({ rewards, setRewards, simulate, settings }: AppStateProps) {
  const [name, setName] = useState("Haunted flash");
  const [cost, setCost] = useState(200);
  const add = () => setRewards([...rewards, { id: Date.now(), name, cost, action: "Trigger selected overlay", enabled: true }]);
  return <main className="page-wrap"><PageTitle title="Redemption Store" eyebrow="Store / Viewer rewards"><Button onClick={add}><ShoppingBag className="h-4 w-4" /> Add reward</Button></PageTitle><div className="grid gap-5 xl:grid-cols-[1fr_390px]"><Panel title="Viewer rewards" subtitle={`Rewards spend ${settings.pointsName} and fire automation actions.`}><div className="reward-grid">{rewards.map((reward) => <div key={reward.id} className="reward-card"><div><h3>{reward.name}</h3><p>{reward.action}</p><strong>{reward.cost.toLocaleString()} {settings.pointsName}</strong></div><div className="flex gap-2"><Button variant="steel" onClick={() => simulate("Points")}>Redeem</Button><Button variant="ghost" onClick={() => setRewards(rewards.map((item) => item.id === reward.id ? { ...item, enabled: !item.enabled } : item))}>{reward.enabled ? "Live" : "Off"}</Button></div></div>)}</div></Panel><Panel title="Create reward"><div className="grid gap-3"><Field label="Reward name"><TextInput value={name} onChange={(event) => setName(event.target.value)} /></Field><Field label="Cost"><TextInput type="number" value={cost} onChange={(event) => setCost(Number(event.target.value))} /></Field><Button onClick={add}>Save reward</Button></div></Panel></div></main>;
}

function SongPage({ songs, setSongs, simulate }: AppStateProps) {
  const [title, setTitle] = useState("Dark request");
  const add = () => setSongs([...songs, { title, artist: "Viewer Track", requestedBy: "Test User", cost: 50, status: "Queued" }]);
  return <main className="page-wrap"><PageTitle title="Spotify Song Requests" eyebrow="Song / Requests" /><div className="grid gap-5 xl:grid-cols-[1fr_380px]"><Panel title="Queue"><div className="table-scroll"><table className="cz-table"><thead><tr><th>Track</th><th>Artist</th><th>User</th><th>Cost</th><th>Status</th></tr></thead><tbody>{songs.map((song, index) => <tr key={`${song.title}-${index}`}><td>{song.title}</td><td>{song.artist}</td><td>{song.requestedBy}</td><td>{song.cost}</td><td>{song.status}</td></tr>)}</tbody></table></div></Panel><Panel title="Request settings"><div className="grid gap-3"><TextInput value={title} onChange={(event) => setTitle(event.target.value)} /><Button onClick={add}>Add to queue</Button><Button variant="steel" onClick={() => simulate("Song")}>Simulate song command</Button></div></Panel></div></main>;
}

function TtsPage({ settings, setSettings, simulate }: AppStateProps) {
  const [phrase, setPhrase] = useState("Welcome to Creepfinity live room");
  const speak = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(phrase));
    }
    simulate("TTS");
  };
  return <main className="page-wrap"><PageTitle title="Text-to-Speech Chat" eyebrow="Sounds / TTS" /><div className="grid gap-5 xl:grid-cols-2"><Panel title="General settings"><div className="grid gap-4"><Field label="Voice"><SelectInput value={settings.ttsVoice} onChange={(event) => setSettings({ ...settings, ttsVoice: event.target.value })}><option>Default Voice</option><option>Deep Narrator</option><option>Fast Reader</option><option>Soft Whisper</option></SelectInput></Field><Field label="Cost per message"><TextInput type="number" value={settings.ttsCost} onChange={(event) => setSettings({ ...settings, ttsCost: Number(event.target.value) })} /></Field></div></Panel><Panel title="Voice tester"><div className="grid gap-3"><TextInput value={phrase} onChange={(event) => setPhrase(event.target.value)} /><Button onClick={speak}><Mic className="h-4 w-4" /> Play test</Button></div></Panel></div></main>;
}

function TemplatesPage({ templates, setTemplates, setSelected }: AppStateProps) {
  return <main className="page-wrap"><PageTitle title="Template Library" eyebrow="Templates / Built in" /><Panel title="Ready-made overlay packs" subtitle="All templates are built in and editable from the overlay gallery."><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{templates.map((template) => <div key={template.id} className="library-card"><div><span style={{ background: template.accent }} /><h3>{template.name}</h3><p>{template.description}</p></div><div className="flex gap-2"><Button variant="steel" onClick={() => setSelected(template.id)}>Use</Button><Button variant="ghost" onClick={() => setTemplates(templates.map((item) => item.id === template.id ? { ...item, status: item.status === "Live" ? "Ready" : "Live" } : item))}>{template.status}</Button></div></div>)}</div></Panel></main>;
}

function AdminPage({ adminAuthed, setAdminAuthed, settings, templates, events, viewers, actions, songs, resetDemo }: AppStateProps & { adminAuthed: boolean; setAdminAuthed: (next: boolean) => void; resetDemo: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email.trim().toLowerCase() === "darkadsterra@gmail.com" && password === "jumanji789") {
      setAdminAuthed(true);
      setError("");
      return;
    }
    setError("Wrong admin email or password.");
  };

  if (!adminAuthed) {
    return (
      <main className="page-wrap">
        <PageTitle title="Admin Login" eyebrow="Admin / Protected" />
        <div className="admin-login-wrap">
          <Panel title="Enter Creepfinity admin panel" subtitle="Use the owner email and password to unlock controls.">
            <form className="grid gap-4" onSubmit={login}>
              <Field label="Admin email"><TextInput type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="darkadsterra@gmail.com" autoComplete="username" /></Field>
              <Field label="Password"><TextInput type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter password" autoComplete="current-password" /></Field>
              {error ? <p className="admin-error">{error}</p> : null}
              <Button type="submit"><Shield className="h-4 w-4" /> Enter admin panel</Button>
            </form>
          </Panel>
        </div>
      </main>
    );
  }

  return (
    <main className="page-wrap">
      <PageTitle title="Admin Panel" eyebrow="Admin / Creepfinity">
        <Button variant="ghost" onClick={() => setAdminAuthed(false)}>Logout</Button>
      </PageTitle>
      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Profile"><Metric icon={Radio} label="Account" value={settings.tiktokName} tone="red" /></Panel>
        <Panel title="Templates"><Metric icon={Layers} label="Total overlays" value={String(templates.length)} tone="violet" /></Panel>
        <Panel title="Audience"><Metric icon={Trophy} label="Tracked users" value={String(viewers.length)} tone="gold" /></Panel>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel title="System controls" subtitle="Local browser profile controls for this stream room.">
          <div className="grid gap-3">
            <div className="feature-row"><Database className="h-4 w-4 text-red-400" /> Events stored: {events.length}</div>
            <div className="feature-row"><Zap className="h-4 w-4 text-red-400" /> Active rules: {actions.filter((action) => action.enabled).length}</div>
            <div className="feature-row"><Music className="h-4 w-4 text-red-400" /> Song queue: {songs.length}</div>
            <Button variant="danger" onClick={resetDemo}><RefreshCw className="h-4 w-4" /> Reset demo data</Button>
          </div>
        </Panel>
        <Panel title="Latest activity" subtitle="Admin view of the most recent stream events.">
          <EventTable events={events.slice(0, 6)} />
        </Panel>
      </div>
    </main>
  );
}

function EventTable({ events }: { events: EventLog[] }) {
  return <div className="table-scroll"><table className="cz-table"><thead><tr><th>Time</th><th>Streamer</th><th>Action</th><th>Description</th><th>Points</th></tr></thead><tbody>{events.map((event) => <tr key={event.id}><td>{event.at}</td><td>{event.user}</td><td>{event.type}</td><td>{event.detail}</td><td>{event.points > 0 ? `+${event.points}` : event.points}</td></tr>)}</tbody></table></div>;
}

function ViewerTable({ viewers }: { viewers: Viewer[] }) {
  return <div className="space-y-2">{viewers.map((viewer, index) => <div key={viewer.name} className="viewer-row"><span>{index + 1}</span><div><strong>{viewer.name}</strong><small>{viewer.role} / {viewer.watch}</small></div><b>{viewer.points.toLocaleString()}</b></div>)}</div>;
}

type AppStateProps = {
  settings: SettingsState;
  setSettings: (next: SettingsState) => void;
  templates: Template[];
  setTemplates: (next: Template[]) => void;
  selected: string;
  setSelected: (next: string) => void;
  events: EventLog[];
  setEvents: (next: EventLog[] | ((previous: EventLog[]) => EventLog[])) => void;
  viewers: Viewer[];
  setViewers: (next: Viewer[] | ((previous: Viewer[]) => Viewer[])) => void;
  actions: ActionRule[];
  setActions: (next: ActionRule[]) => void;
  songs: SongRequest[];
  setSongs: (next: SongRequest[]) => void;
  commands: CommandItem[];
  setCommands: (next: CommandItem[]) => void;
  goals: Goal[];
  setGoals: (next: Goal[]) => void;
  rewards: Reward[];
  setRewards: (next: Reward[]) => void;
  simulate: (type: string) => void;
  savePing: () => void;
};

function NotFoundPage() {
  return <main className="page-wrap"><PageTitle title="Signal Lost" eyebrow="404" /><Panel title="No module found"><p className="text-zinc-500">This Creepfinity module does not exist yet.</p></Panel></main>;
}

function OverlayOnly({ templates, events }: { templates: Template[]; events: EventLog[] }) {
  const [location] = useLocation();
  const id = decodeURIComponent(location.replace(/^\/overlay\//, "").split("?")[0] || "coin-jar");
  const template = templates.find((item) => item.id === id) ?? templates[0];

  return (
    <div className="obs-overlay-page">
      <OverlayVisual template={template} burst={events.length} />
    </div>
  );
}

function AppRouter() {
  const [location] = useLocation();
  const [settings, setSettings] = useLocalStorage("cz.settings", defaultSettings);
  const [templates, setTemplates] = useLocalStorage("cz.templates", defaultTemplates);
  const [events, setEvents] = useLocalStorage<EventLog[]>("cz.events", [
    { id: 1, user: "NightCaller", type: "Gift", detail: "sent Rose x10", points: 120, at: nowLabel() },
    { id: 2, user: "RedStatic", type: "Like", detail: "hit a 500 like milestone", points: 50, at: nowLabel() },
    { id: 3, user: "AshenSignal", type: "Command", detail: "used !spin", points: -25, at: nowLabel() },
  ]);
  const [viewers, setViewers] = useLocalStorage("cz.viewers", defaultViewers);
  const [actions, setActions] = useLocalStorage("cz.actions", defaultActions);
  const [songs, setSongs] = useLocalStorage("cz.songs", defaultSongs);
  const [commands, setCommands] = useLocalStorage("cz.commands", defaultCommands);
  const [goals, setGoals] = useLocalStorage("cz.goals", defaultGoals);
  const [rewards, setRewards] = useLocalStorage("cz.rewards", defaultRewards);
  const [selected, setSelected] = useLocalStorage("cz.selected", "coin-jar");
  const [adminAuthed, setAdminAuthed] = useLocalStorage("cz.admin.auth", false);

  useEffect(() => {
    document.title = "Creepfinity";
  }, []);

  const simulate = (type: string) => {
    const names = ["NightCaller", "RedStatic", "AshenSignal", "VantaRose", "CryptByte", "MothFrame"];
    const user = names[Math.floor(Math.random() * names.length)];
    const points = type === "Command" ? -25 : type === "Song" ? -50 : type === "Gift" ? 120 : type === "Like" ? 50 : 20;
    const detail = type === "Gift" ? "sent a haunted gift" : type === "Like" ? "started a like wave" : type === "Song" ? "requested a track" : type === "TTS" ? "played a TTS message" : type === "Sound" ? "triggered a sound alert" : `triggered ${type}`;
    setEvents((previous) => [{ id: Date.now(), user, type, detail, points, at: nowLabel() }, ...previous].slice(0, 80));
    setViewers((previous) => previous.map((viewer) => viewer.name === user ? { ...viewer, points: Math.max(0, viewer.points + points), gifts: viewer.gifts + (type === "Gift" ? 1 : 0) } : viewer).sort((a, b) => b.points - a.points));
  };

  const savePing = () => simulate("Setup");
  const resetDemo = () => {
    localStorage.removeItem("cz.settings");
    localStorage.removeItem("cz.templates");
    localStorage.removeItem("cz.events");
    localStorage.removeItem("cz.viewers");
    localStorage.removeItem("cz.actions");
    localStorage.removeItem("cz.songs");
    localStorage.removeItem("cz.commands");
    localStorage.removeItem("cz.goals");
    localStorage.removeItem("cz.rewards");
    localStorage.removeItem("cz.selected");
    localStorage.removeItem("cz.admin.auth");
    window.location.reload();
  };

  const state = useMemo(() => ({ settings, setSettings, templates, setTemplates, selected, setSelected, events, setEvents, viewers, setViewers, actions, setActions, songs, setSongs, commands, setCommands, goals, setGoals, rewards, setRewards, simulate, savePing }), [settings, templates, selected, events, viewers, actions, songs, commands, goals, rewards]);

  if (location.startsWith("/overlay/")) {
    return <OverlayOnly templates={templates} events={events} />;
  }

  return (
    <div className="cz-app">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar settings={settings} resetDemo={resetDemo} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Switch>
            <Route path="/" component={() => <Dashboard {...state} />} />
            <Route path="/studio" component={() => <StudioPage {...state} />} />
            <Route path="/setup" component={() => <SetupPage {...state} />} />
            <Route path="/overlays" component={() => <OverlaysPage {...state} />} />
            <Route path="/actions" component={() => <ActionsPage {...state} />} />
            <Route path="/sounds" component={() => <SoundsPage {...state} />} />
            <Route path="/chat" component={() => <ChatPage {...state} />} />
            <Route path="/points" component={() => <PointsPage {...state} />} />
            <Route path="/song" component={() => <SongPage {...state} />} />
            <Route path="/tts" component={() => <TtsPage {...state} />} />
            <Route path="/goals" component={() => <GoalsPage {...state} />} />
            <Route path="/store" component={() => <StorePage {...state} />} />
            <Route path="/templates" component={() => <TemplatesPage {...state} />} />
            <Route path="/admin" component={() => <AdminPage {...state} adminAuthed={adminAuthed} setAdminAuthed={setAdminAuthed} resetDemo={resetDemo} />} />
            <Route component={NotFoundPage} />
          </Switch>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRouter />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
