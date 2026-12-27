import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'viberoom.db');
export const db = new DatabaseSync(DB_PATH);

const CURRENT_SCHEMA_VERSION = 5;

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS db_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    username TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    vibe_frequency TEXT NOT NULL DEFAULT 'daily',
    primary_tools_json TEXT NOT NULL DEFAULT '[]',
    experience_level TEXT NOT NULL DEFAULT 'indie_hacker',
    building_focus_json TEXT NOT NULL DEFAULT '[]',
    stack_skills_json TEXT NOT NULL DEFAULT '[]',
    reputation_weight REAL NOT NULL DEFAULT 1.0,
    looking_for_partner INTEGER NOT NULL DEFAULT 0,
    partner_skills_needed_json TEXT NOT NULL DEFAULT '[]',
    partner_time_commitment TEXT NOT NULL DEFAULT '',
    vibe_coins INTEGER NOT NULL DEFAULT 50,
    streak_days INTEGER NOT NULL DEFAULT 1,
    karma_score INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    author_username TEXT NOT NULL,
    category TEXT NOT NULL,
    built_with TEXT NOT NULL DEFAULT 'Claude Code',
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    roast_requested INTEGER NOT NULL DEFAULT 0,
    upvotes INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS arcade_scores (
    id TEXT PRIMARY KEY,
    game_id TEXT NOT NULL,
    username TEXT NOT NULL,
    score INTEGER NOT NULL,
    played_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS vibe_bar_checkins (
    username TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    project_type TEXT NOT NULL,
    built_with TEXT NOT NULL,
    building_summary TEXT NOT NULL,
    help_needed TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS room_messages (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL,
    sender_username TEXT NOT NULL,
    author_name TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'chat',
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_room_messages_room_time
    ON room_messages (room_id, created_at ASC);

  CREATE TABLE IF NOT EXISTS network_snapshot (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    state_json TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  );
`);

const schemaRow = db
  .prepare("SELECT value FROM db_meta WHERE key = 'schema_version'")
  .get() as { value?: string } | undefined;

if (Number(schemaRow?.value ?? 0) < CURRENT_SCHEMA_VERSION) {
  db.exec(`
    DROP TABLE IF EXISTS users;
    CREATE TABLE users (
      username TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      vibe_frequency TEXT NOT NULL DEFAULT 'daily',
      primary_tools_json TEXT NOT NULL DEFAULT '[]',
      experience_level TEXT NOT NULL DEFAULT 'indie_hacker',
      building_focus_json TEXT NOT NULL DEFAULT '[]',
      stack_skills_json TEXT NOT NULL DEFAULT '[]',
      reputation_weight REAL NOT NULL DEFAULT 1.0,
      looking_for_partner INTEGER NOT NULL DEFAULT 0,
      partner_skills_needed_json TEXT NOT NULL DEFAULT '[]',
      partner_time_commitment TEXT NOT NULL DEFAULT '',
      vibe_coins INTEGER NOT NULL DEFAULT 50,
      streak_days INTEGER NOT NULL DEFAULT 1,
      karma_score INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );
    DELETE FROM posts;
    DELETE FROM arcade_scores;
    DELETE FROM vibe_bar_checkins;
    DELETE FROM network_snapshot;
  `);
  db.prepare(`
    INSERT INTO db_meta (key, value) VALUES ('schema_version', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(String(CURRENT_SCHEMA_VERSION));
}

export interface DbSnapshotRow {
  state_json: string;
  version: number;
  updated_at: string;
}

export function readDbSnapshot(): DbSnapshotRow | null {
  const row = db
    .prepare('SELECT state_json, version, updated_at FROM network_snapshot WHERE id = 1')
    .get() as DbSnapshotRow | undefined;
  return row ?? null;
}

export function indexStateIntoRelationalTables(state: Record<string, unknown>): void {
  const now = new Date().toISOString();

  const users = (state.users ?? {}) as Record<string, Record<string, unknown>>;
  const upsertUser = db.prepare(`
    INSERT INTO users (
      username, display_name, bio, vibe_frequency, primary_tools_json,
      experience_level, building_focus_json, stack_skills_json, reputation_weight,
      looking_for_partner, partner_skills_needed_json, partner_time_commitment,
      vibe_coins, streak_days, karma_score, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      display_name = excluded.display_name,
      bio = excluded.bio,
      vibe_frequency = excluded.vibe_frequency,
      primary_tools_json = excluded.primary_tools_json,
      experience_level = excluded.experience_level,
      building_focus_json = excluded.building_focus_json,
      stack_skills_json = excluded.stack_skills_json,
      reputation_weight = excluded.reputation_weight,
      looking_for_partner = excluded.looking_for_partner,
      partner_skills_needed_json = excluded.partner_skills_needed_json,
      partner_time_commitment = excluded.partner_time_commitment,
      vibe_coins = excluded.vibe_coins,
      streak_days = excluded.streak_days,
      karma_score = excluded.karma_score,
      updated_at = excluded.updated_at
  `);

  for (const u of Object.values(users)) {
    upsertUser.run(
      String(u.username ?? ''),
      String(u.display_name ?? ''),
      String(u.bio ?? ''),
      String(u.vibe_frequency ?? 'daily'),
      JSON.stringify(u.primary_tools ?? []),
      String(u.experience_level ?? 'indie_hacker'),
      JSON.stringify(u.building_focus ?? []),
      JSON.stringify(u.stack_skills ?? []),
      Number(u.reputation_weight ?? 1.0),
      u.looking_for_partner ? 1 : 0,
      JSON.stringify(u.partner_skills_needed ?? []),
      String(u.partner_time_commitment ?? ''),
      Number(u.vibe_coins ?? 50),
      Number(u.streak_days ?? 1),
      Number(u.karma_score ?? 0),
      now
    );
  }

  db.exec('DELETE FROM posts');
  const posts = (state.posts ?? []) as Record<string, unknown>[];
  const insertPost = db.prepare(`
    INSERT INTO posts (id, author_username, category, built_with, title, body, roast_requested, upvotes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of posts) {
    insertPost.run(
      String(p.id ?? ''),
      String(p.author_username ?? ''),
      String(p.category ?? 'SaaS'),
      String(p.built_with ?? 'Claude Code'),
      String(p.title ?? ''),
      String(p.body ?? ''),
      p.roast_requested ? 1 : 0,
      Number(p.upvotes ?? 0),
      String(p.created_at ?? now)
    );
  }

  db.exec('DELETE FROM vibe_bar_checkins');
  const vibeBar = (state.vibeHour ?? {}) as { checkins?: Record<string, unknown>[] };
  const checkins = vibeBar.checkins ?? [];
  const insertCheckin = db.prepare(`
    INSERT INTO vibe_bar_checkins (username, display_name, project_type, built_with, building_summary, help_needed, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const c of checkins) {
    insertCheckin.run(
      String(c.username ?? ''),
      String(c.display_name ?? ''),
      String(c.project_type ?? 'SaaS'),
      String(c.built_with ?? 'Claude Code'),
      String(c.building_summary ?? ''),
      String(c.help_needed ?? ''),
      String(c.created_at ?? now)
    );
  }
}

export function writeDbSnapshot(state: Record<string, unknown>): DbSnapshotRow {
  const now = new Date().toISOString();
  const current = readDbSnapshot();
  const nextVersion = (current?.version ?? 0) + 1;
  const serialized = JSON.stringify(state);

  db.prepare(`
    INSERT INTO network_snapshot (id, state_json, version, updated_at)
    VALUES (1, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      state_json = excluded.state_json,
      version = excluded.version,
      updated_at = excluded.updated_at
  `).run(serialized, nextVersion, now);

  indexStateIntoRelationalTables(state);
  return { state_json: serialized, version: nextVersion, updated_at: now };
}

export function getDbStats(): {
  users: number;
  posts: number;
  checkins: number;
  scores: number;
  dbPath: string;
} {
  const users = Number((db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c);
  const posts = Number((db.prepare('SELECT COUNT(*) AS c FROM posts').get() as { c: number }).c);
  const checkins = Number((db.prepare('SELECT COUNT(*) AS c FROM vibe_bar_checkins').get() as { c: number }).c);
  const scores = Number((db.prepare('SELECT COUNT(*) AS c FROM arcade_scores').get() as { c: number }).c);
  return { users, posts, checkins, scores, dbPath: DB_PATH };
}

export interface PersistedRoomMessage {
  id: string;
  room_id: string;
  sender_username: string;
  author_name: string;
  kind: string;
  body: string;
  created_at: string;
}

export function insertRoomMessage(msg: PersistedRoomMessage): void {
  db.prepare(`
    INSERT OR IGNORE INTO room_messages (id, room_id, sender_username, author_name, kind, body, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(msg.id, msg.room_id, msg.sender_username, msg.author_name, msg.kind, msg.body, msg.created_at);
}

export function listRoomMessagesSince(roomId: string, afterIso?: string | null, limit = 80): PersistedRoomMessage[] {
  if (afterIso) {
    return db
      .prepare(
        'SELECT id, room_id, sender_username, author_name, kind, body, created_at FROM room_messages WHERE room_id = ? AND created_at > ? ORDER BY created_at ASC LIMIT ?'
      )
      .all(roomId, afterIso, limit) as unknown as PersistedRoomMessage[];
  }
  return db
    .prepare(
      'SELECT id, room_id, sender_username, author_name, kind, body, created_at FROM room_messages WHERE room_id = ? ORDER BY created_at ASC LIMIT ?'
    )
    .all(roomId, limit) as unknown as PersistedRoomMessage[];
}
