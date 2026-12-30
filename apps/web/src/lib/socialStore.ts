import { useEffect, useState } from 'react';
import type { UserProfile } from '../contexts/AuthContext.js';
import { WHITEBOARD_WS_URL } from './api.js';
import {
  CURATED_PROMPT_WORKBENCH,
  INITIAL_ARCADE_GAMES,
  INITIAL_FEATURED_APPS,
  type ArcadeGame,
  type BuilderStory,
  type CommunityPost,
  type CompanionIdea,
  type CuratedPromptTemplate,
  type DirectMessage,
  type HackathonEntry,
  type HumanNotification,
  type SquadRoom,
  type UserBuild,
  type VibeHourCheckin,
  type VibeHourStage,
  type VibeRoomIdeaProposal,
} from './demoData.js';

export interface DirectoryUser {
  username: string;
  display_name: string;
  bio: string;
  vibe_frequency: string;
  primary_tools: string[];
  experience_level: string;
  building_focus: string[];
  stack_skills: string[];
  reputation_weight: number;
  looking_for_partner?: boolean;
  partner_skills_needed?: string[];
  partner_time_commitment?: string;
  vibe_coins?: number;
  streak_days?: number;
  karma_score?: number;
  reactions_given?: number;
  reviews_given_count?: number;
  games_played?: number;
  spotlight_build_id?: string | null;
}

export interface MatchQueueEntry {
  username: string;
  display_name: string;
  vibe: string;
  stack_tags: string[];
  topic: string;
  joinedAt: number;
  matchedRoomId?: string;
  matchedPartner?: string;
}

export interface FriendRequest {
  id: string;
  from: string;
  to: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

export interface AbuseReport {
  id: string;
  reporter: string;
  target: string;
  kind: 'user' | 'post' | 'live_room' | 'dm' | 'game';
  reason: string;
  created_at: string;
}

export interface NetworkState {
  users: Record<string, DirectoryUser>;
  follows: Record<string, string[]>;
  friends: Record<string, string[]>;
  friendRequests: FriendRequest[];
  directMessages: DirectMessage[];
  blocks: Record<string, string[]>;
  reports: AbuseReport[];
  reviewsGiven: Record<string, string[]>;
  posts: CommunityPost[];
  stories: BuilderStory[];
  builds: UserBuild[];
  prompts: CuratedPromptTemplate[];
  matchQueue: MatchQueueEntry[];
  vibeHour: {
    stage: VibeHourStage;
    rsvps: string[];
    checkins: VibeHourCheckin[];
    hostUsername: string | null;
  };
  arcadeGames: ArcadeGame[];
  dailyDropScores: Record<string, { username: string; score: number; playedAt: string }[]>;
  squads: SquadRoom[];
  hackathonEntries: HackathonEntry[];
  notifications: HumanNotification[];
  companionIdeas: CompanionIdea[];
  ideaProposals: VibeRoomIdeaProposal[];
}

export interface DbStatusMeta {
  connected: boolean;
  version: number;
  usersCount: number;
  postsCount: number;
}

export interface KarmaTierInfo {
  karma: number;
  level: number;
  tierName: string;
  multiplier: number;
  nextLevelAt: number;
  rank: number;
  spotlightChancePct: number;
}

const STORAGE_KEY = 'viberoom_network_state_v5';
const CHANNEL_NAME = 'viberoom_net_v5';

/**
 * Pure user-only initial database state (ZERO dummy or AI fake personas).
 */
function buildInitialState(): NetworkState {
  return {
    users: {},
    follows: {},
    friends: {},
    friendRequests: [],
    directMessages: [],
    blocks: {},
    reports: [],
    reviewsGiven: {},
    posts: [],
    stories: [],
    builds: [],
    prompts: CURATED_PROMPT_WORKBENCH,
    matchQueue: [],
    vibeHour: {
      stage: 'checkin',
      rsvps: [],
      checkins: INITIAL_FEATURED_APPS,
      hostUsername: null,
    },
    arcadeGames: INITIAL_ARCADE_GAMES,
    dailyDropScores: {},
    squads: [],
    hackathonEntries: [],
    notifications: [],
    companionIdeas: [],
    ideaProposals: [],
  };
}

let dbMeta: DbStatusMeta = {
  connected: false,
  version: 0,
  usersCount: 0,
  postsCount: 0,
};

const channel =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
const listeners = new Set<() => void>();

function notifyLocalListeners(): void {
  listeners.forEach((fn) => fn());
}

function normalizeArcadeGames(existing: ArcadeGame[] | undefined): ArcadeGame[] {
  const safeList = Array.isArray(existing) ? existing : [];
  const byId = new Map(safeList.map((g) => [g.id, g]));
  const userGames = safeList.filter((g) => !g.is_house_game && !g.id.startsWith('house-game-'));
  const curatedRealGames = INITIAL_ARCADE_GAMES.map((fresh) => {
    const prev = byId.get(fresh.id);
    return prev
      ? { ...fresh, plays: prev.plays, high_score: prev.high_score, high_scorer: prev.high_scorer }
      : fresh;
  });
  return [...userGames, ...curatedRealGames];
}

function normalizeVibeBarApps(existing: VibeHourCheckin[] | undefined): VibeHourCheckin[] {
  const safe = Array.isArray(existing) ? existing : [];
  const userEntries = safe.filter((c) => !c.is_featured_showcase && !String(c.id).startsWith('featured-app-'));
  return [...userEntries, ...INITIAL_FEATURED_APPS];
}

function normalizeState(rawState: NetworkState): NetworkState {
  return {
    ...rawState,
    arcadeGames: normalizeArcadeGames(rawState.arcadeGames),
    vibeHour: {
      ...(rawState.vibeHour ?? { stage: 'checkin', rsvps: [], hostUsername: null }),
      checkins: normalizeVibeBarApps(rawState.vibeHour?.checkins),
    },
    ideaProposals: Array.isArray(rawState.ideaProposals) ? rawState.ideaProposals : [],
  };
}

export function loadNetworkState(): NetworkState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = buildInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    const parsed = JSON.parse(raw) as NetworkState;
    return normalizeState(parsed);
  } catch {
    return buildInitialState();
  }
}

async function persistToSqliteServer(state: NetworkState): Promise<void> {
  try {
    const res = await fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state }),
    });
    if (res.ok) {
      const json = (await res.json()) as {
        version?: number;
        db?: { users: number; posts: number };
      };
      dbMeta = {
        connected: true,
        version: json.version ?? dbMeta.version + 1,
        usersCount: json.db?.users ?? Object.keys(state.users).length,
        postsCount: json.db?.posts ?? state.posts.length,
      };
      notifyLocalListeners();
    }
  } catch {
    // Graceful local fallback if backend unavailable
  }
}

let hydrated = false;
async function hydrateFromSqliteServer(): Promise<void> {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;

  try {
    const res = await fetch('/api/state');
    if (!res.ok) return;
    const json = (await res.json()) as {
      initialized: boolean;
      version: number;
      state: NetworkState | null;
      db?: { users: number; posts: number };
    };
    if (json.initialized && json.state) {
      const normalized = normalizeState(json.state);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      dbMeta = {
        connected: true,
        version: json.version,
        usersCount: json.db?.users ?? Object.keys(normalized.users).length,
        postsCount: json.db?.posts ?? normalized.posts.length,
      };
      notifyLocalListeners();
    } else {
      const initial = loadNetworkState();
      await persistToSqliteServer(initial);
    }
  } catch {
    // Keep working seamlessly offline
  }
}

if (typeof window !== 'undefined') {
  void hydrateFromSqliteServer();

  try {
    const wsBase = WHITEBOARD_WS_URL.replace(/\/ws\/whiteboard\/?$/, '').replace(/\/$/, '');
    const stateWs = new WebSocket(`${wsBase}/state-sync`);
    stateWs.onmessage = async (evt) => {
      try {
        const msg = JSON.parse(String(evt.data)) as { type?: string; version?: number };
        if (msg.type === 'state-updated' && (msg.version ?? 0) > dbMeta.version) {
          const res = await fetch('/api/state');
          if (!res.ok) return;
          const json = (await res.json()) as {
            initialized: boolean;
            version: number;
            state: NetworkState | null;
            db?: { users: number; posts: number };
          };
          if (json.initialized && json.state) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(json.state));
            dbMeta = {
              connected: true,
              version: json.version,
              usersCount: json.db?.users ?? Object.keys(json.state.users).length,
              postsCount: json.db?.posts ?? json.state.posts.length,
            };
            notifyLocalListeners();
          }
        }
      } catch {
        // Ignore parse failures
      }
    };
  } catch {
    // Ignore WS initialization failures
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      notifyLocalListeners();
    }
  });
}

if (channel) {
  channel.onmessage = () => {
    notifyLocalListeners();
  };
}

export function mutateNetworkState(updater: (prev: NetworkState) => NetworkState): NetworkState {
  const prev = loadNetworkState();
  const next = updater(prev);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  notifyLocalListeners();
  channel?.postMessage({ type: 'sync', ts: Date.now() });
  void persistToSqliteServer(next);
  return next;
}

export function registerProfileInNetwork(profile: UserProfile): void {
  mutateNetworkState((prev) => {
    const existing = prev.users[profile.username];
    const isFirstUser = Object.keys(prev.users).length === 0;
    return {
      ...prev,
      users: {
        ...prev.users,
        [profile.username]: {
          username: profile.username,
          display_name: profile.display_name,
          bio: profile.bio,
          vibe_frequency: profile.vibe_frequency,
          primary_tools: profile.primary_tools,
          experience_level: profile.experience_level,
          building_focus: profile.building_focus ?? [],
          stack_skills: profile.stack_skills,
          reputation_weight: profile.reputation_weight,
          looking_for_partner: profile.looking_for_partner ?? existing?.looking_for_partner ?? false,
          partner_skills_needed: profile.partner_skills_needed ?? existing?.partner_skills_needed ?? [],
          partner_time_commitment: profile.partner_time_commitment ?? existing?.partner_time_commitment ?? '',
          vibe_coins: existing?.vibe_coins ?? 50,
          streak_days: existing?.streak_days ?? 1,
          karma_score: existing?.karma_score ?? 0,
          reactions_given: existing?.reactions_given ?? 0,
          reviews_given_count: existing?.reviews_given_count ?? 0,
          games_played: existing?.games_played ?? 0,
          spotlight_build_id: existing?.spotlight_build_id ?? null,
        },
      },
      vibeHour: {
        ...prev.vibeHour,
        hostUsername: prev.vibeHour.hostUsername ?? (isFirstUser ? profile.username : null),
      },
    };
  });
}

export function awardUserCoins(username: string, delta: number): void {
  if (!username || delta === 0) return;
  mutateNetworkState((prev) => {
    const target = prev.users[username];
    if (!target) return prev;
    return {
      ...prev,
      users: {
        ...prev.users,
        [username]: {
          ...target,
          vibe_coins: Math.max(0, (target.vibe_coins ?? 50) + delta),
        },
      },
    };
  });
}

export function awardCommunityKarma(
  username: string,
  karmaDelta: number,
  statField?: 'reactions_given' | 'reviews_given_count' | 'games_played',
  coinsDelta = 0
): void {
  if (!username || karmaDelta <= 0) return;
  mutateNetworkState((prev) => {
    const target = prev.users[username];
    if (!target) return prev;
    const nextKarma = (target.karma_score ?? 0) + karmaDelta;
    const nextMultiplier = Number((1 + Math.min(3, nextKarma / 100)).toFixed(2));
    return {
      ...prev,
      users: {
        ...prev.users,
        [username]: {
          ...target,
          karma_score: nextKarma,
          reputation_weight: nextMultiplier,
          vibe_coins: (target.vibe_coins ?? 50) + coinsDelta,
          reactions_given:
            (target.reactions_given ?? 0) + (statField === 'reactions_given' ? 1 : 0),
          reviews_given_count:
            (target.reviews_given_count ?? 0) + (statField === 'reviews_given_count' ? 1 : 0),
          games_played: (target.games_played ?? 0) + (statField === 'games_played' ? 1 : 0),
        },
      },
    };
  });
}

export function computeKarmaTier(karma: number): {
  level: number;
  tierName: string;
  multiplier: number;
  nextLevelAt: number;
} {
  const level = Math.floor(karma / 50) + 1;
  const multiplier = Number((1 + Math.min(3, karma / 100)).toFixed(2));
  const tierName =
    karma >= 250
      ? 'Spotlight VIP'
      : karma >= 120
        ? 'Curator'
        : karma >= 50
          ? 'Club Regular'
          : 'Fresh Builder';
  const nextLevelAt = level * 50;
  return { level, tierName, multiplier, nextLevelAt };
}

export function getKarmaLeaderboard(state: NetworkState): Array<{
  user: DirectoryUser;
  info: KarmaTierInfo;
  showcaseBuild: UserBuild | null;
}> {
  const allUsers = Object.values(state.users);
  const scored = allUsers
    .map((u) => {
      const karma = u.karma_score ?? 0;
      const tier = computeKarmaTier(karma);
      const userBuilds = state.builds.filter((b) => b.username === u.username);
      const showcaseBuild =
        userBuilds.find((b) => b.id === u.spotlight_build_id) ?? userBuilds[0] ?? null;
      const weight = Math.max(10, karma * tier.multiplier + (showcaseBuild ? 15 : 0));
      return { user: u, karma, tier, showcaseBuild, weight };
    })
    .sort((a, b) => b.karma - a.karma || b.weight - a.weight);

  const totalWeight = Math.max(1, scored.reduce((sum, r) => sum + r.weight, 0));

  return scored.map((r, idx) => ({
    user: r.user,
    showcaseBuild: r.showcaseBuild,
    info: {
      karma: r.karma,
      level: r.tier.level,
      tierName: r.tier.tierName,
      multiplier: r.tier.multiplier,
      nextLevelAt: r.tier.nextLevelAt,
      rank: idx + 1,
      spotlightChancePct: Math.round((r.weight / totalWeight) * 100),
    },
  }));
}

export function getTopSpotlightEntry(state: NetworkState): {
  user: DirectoryUser;
  build: UserBuild;
  info: KarmaTierInfo;
} | null {
  const board = getKarmaLeaderboard(state);
  const winner = board.find((entry) => entry.showcaseBuild !== null);
  if (!winner || !winner.showcaseBuild) return null;
  return {
    user: winner.user,
    build: winner.showcaseBuild,
    info: winner.info,
  };
}

export function pushHumanNotification(
  recipient: string,
  actor: string,
  text: string,
  link = '/'
): void {
  if (!recipient || recipient === actor) return;
  mutateNetworkState((prev) => ({
    ...prev,
    notifications: [
      {
        id: crypto.randomUUID(),
        recipient,
        actor,
        text,
        link,
        read: false,
        created_at: new Date().toISOString(),
      },
      ...prev.notifications,
    ].slice(0, 40),
  }));
}

export function useNetworkState(): NetworkState {
  const [state, setState] = useState<NetworkState>(() => loadNetworkState());

  useEffect(() => {
    const refresh = () => setState(loadNetworkState());
    listeners.add(refresh);
    return () => {
      listeners.delete(refresh);
    };
  }, []);

  return state;
}

export function useDbStatus(): DbStatusMeta {
  const [meta, setMeta] = useState<DbStatusMeta>(() => dbMeta);

  useEffect(() => {
    const refresh = () => setMeta({ ...dbMeta });
    listeners.add(refresh);
    return () => {
      listeners.delete(refresh);
    };
  }, []);

  return meta;
}

export function getFollowersOf(state: NetworkState, targetUsername: string): string[] {
  return Object.entries(state.follows)
    .filter(([, list]) => list.includes(targetUsername))
    .map(([follower]) => follower);
}

export function getFollowingOf(state: NetworkState, targetUsername: string): string[] {
  return state.follows[targetUsername] ?? [];
}

export function areAcceptedFriends(state: NetworkState, a: string, b: string): boolean {
  if (!a || !b || a === b) return false;
  return (state.friends[a] ?? []).includes(b) || (state.friends[b] ?? []).includes(a);
}

export function isBlockedBetween(state: NetworkState, a: string, b: string): boolean {
  if (!a || !b) return false;
  return (state.blocks[a] ?? []).includes(b) || (state.blocks[b] ?? []).includes(a);
}
