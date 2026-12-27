import { z } from 'zod';

export const SessionStatusSchema = z.enum(['idea', 'building', 'stuck', 'polishing']);
export type SessionStatus = z.infer<typeof SessionStatusSchema>;

export const SessionVisibilitySchema = z.enum(['public', 'unlisted', 'private']);
export type SessionVisibility = z.infer<typeof SessionVisibilitySchema>;

export const SnapshotKindSchema = z.enum(['image', 'dom']);
export type SnapshotKind = z.infer<typeof SnapshotKindSchema>;

export const CommentAnchorTypeSchema = z.enum(['snapshot_region', 'prompt_entry']);
export type CommentAnchorType = z.infer<typeof CommentAnchorTypeSchema>;

export const SuggestionStatusSchema = z.enum(['pending', 'accepted', 'rejected']);
export type SuggestionStatus = z.infer<typeof SuggestionStatusSchema>;

export const TokenScopeSchema = z.enum(['snapshot:write', 'prompt:write', 'session:read']);
export type TokenScope = z.infer<typeof TokenScopeSchema>;

export const ProfileSchema = z.object({
  id: z.string().uuid(),
  username: z.string().min(2).max(32).regex(/^[a-zA-Z0-9_-]+$/),
  display_name: z.string().min(1).max(64),
  avatar_url: z.string().url().nullable().optional(),
  bio: z.string().max(500).default(''),
  stack_skills: z.array(z.string().min(1).max(32)).max(20).default([]),
  is_moderator: z.boolean().default(false),
  created_at: z.string(),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const ReputationSchema = z.object({
  user_id: z.string().uuid(),
  score: z.number().min(1),
  helpful_suggestions: z.number().int().min(0),
  sessions_hosted: z.number().int().min(0),
  ratings_given: z.number().int().min(0),
  weight: z.number().min(0.5).max(5),
});
export type Reputation = z.infer<typeof ReputationSchema>;

export const CreateSessionSchema = z.object({
  title: z.string().trim().min(3).max(120),
  idea_one_liner: z.string().trim().min(5).max(280),
  stack: z.array(z.string().trim().min(1).max(32)).max(15).default([]),
  status: SessionStatusSchema.default('building'),
  help_wanted_tags: z.array(z.string().trim().min(1).max(32)).max(12).default([]),
  visibility: SessionVisibilitySchema.default('public'),
  preview_url: z.string().url().nullable().optional(),
  turnstile_token: z.string().min(1).optional(),
});
export type CreateSessionInput = z.infer<typeof CreateSessionSchema>;

export const UpdateSessionSchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  idea_one_liner: z.string().trim().min(5).max(280).optional(),
  stack: z.array(z.string().trim().min(1).max(32)).max(15).optional(),
  status: SessionStatusSchema.optional(),
  help_wanted_tags: z.array(z.string().trim().min(1).max(32)).max(12).optional(),
  visibility: SessionVisibilitySchema.optional(),
  stuck_note: z.string().trim().max(500).nullable().optional(),
  preview_url: z.string().url().nullable().optional(),
  preview_approved: z.boolean().optional(),
});

export const RedactionFindingSchema = z.object({
  rule: z.string(),
  severity: z.enum(['high', 'medium']),
  matchPreview: z.string(),
  start: z.number().int().min(0),
  end: z.number().int().min(0),
  line: z.number().int().min(1),
});
export type RedactionFinding = z.infer<typeof RedactionFindingSchema>;

export const PublishPromptSchema = z.object({
  session_id: z.string().uuid(),
  tool_name: z.string().trim().min(1).max(40).default('cursor'),
  prompt_text: z.string().min(1).max(12000),
  outcome_note: z.string().trim().max(1000).default(''),
  host_reviewed: z.boolean().default(true),
});
export type PublishPromptInput = z.infer<typeof PublishPromptSchema>;

export const RedactRegionSchema = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  w: z.number().min(0).max(100),
  h: z.number().min(0).max(100),
  label: z.string().max(64).default('REDACTED'),
});
export type RedactRegion = z.infer<typeof RedactRegionSchema>;

export const PublishDomSnapshotSchema = z.object({
  session_id: z.string().uuid(),
  kind: z.literal('dom'),
  dom_html: z.string().min(1).max(250_000),
  note: z.string().trim().max(500).default(''),
  url: z.string().max(512).optional(),
  viewport: z.object({ width: z.number().int(), height: z.number().int() }).optional(),
});

export const CreateCommentSchema = z.discriminatedUnion('anchor_type', [
  z.object({
    session_id: z.string().uuid(),
    parent_id: z.string().uuid().nullable().optional(),
    anchor_type: z.literal('snapshot_region'),
    snapshot_id: z.string().uuid(),
    anchor_x: z.number().min(0).max(100),
    anchor_y: z.number().min(0).max(100),
    anchor_w: z.number().min(0).max(100).optional(),
    anchor_h: z.number().min(0).max(100).optional(),
    body: z.string().trim().min(1).max(2000),
    turnstile_token: z.string().optional(),
  }),
  z.object({
    session_id: z.string().uuid(),
    parent_id: z.string().uuid().nullable().optional(),
    anchor_type: z.literal('prompt_entry'),
    prompt_entry_id: z.string().uuid(),
    body: z.string().trim().min(1).max(2000),
    turnstile_token: z.string().optional(),
  }),
]);
export type CreateCommentInput = z.infer<typeof CreateCommentSchema>;

export const CreateSuggestionSchema = z.object({
  session_id: z.string().uuid(),
  title: z.string().trim().min(3).max(120),
  suggested_prompt: z.string().trim().min(5).max(6000),
  rationale: z.string().trim().max(800).default(''),
  turnstile_token: z.string().optional(),
});

export const UpsertRatingSchema = z.object({
  session_id: z.string().uuid(),
  idea_score: z.number().int().min(1).max(5),
  ux_score: z.number().int().min(1).max(5),
  feasibility_score: z.number().int().min(1).max(5),
  polish_score: z.number().int().min(1).max(5),
  note: z.string().trim().max(500).default(''),
});

export const CreateApiTokenSchema = z.object({
  session_id: z.string().uuid(),
  name: z.string().trim().min(1).max(64),
  scopes: z.array(TokenScopeSchema).min(1).max(3).default(['snapshot:write', 'prompt:write']),
  ttl_days: z.number().int().min(1).max(90).default(14),
});

export const AbuseReportSchema = z.object({
  target_type: z.enum(['session', 'snapshot', 'prompt_entry', 'comment', 'suggestion', 'user']),
  target_id: z.string().uuid(),
  reason: z.string().trim().min(5).max(500),
});

export const FeedQuerySchema = z.object({
  stack: z.string().max(32).optional(),
  status: SessionStatusSchema.optional(),
  help_wanted: z.string().max(32).optional(),
  sort: z.enum(['trending', 'recent', 'top_rated']).default('trending'),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
