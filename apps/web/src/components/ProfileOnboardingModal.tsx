import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, UserCheck, X } from 'lucide-react';
import { sanitizePlainText } from '@viberoom/shared';
import {
  useAuth,
  type BuilderExperience,
  type VibeFrequency,
} from '../contexts/AuthContext.js';

const FREQUENCY_OPTIONS: { id: VibeFrequency; label: string; desc: string }[] = [
  { id: 'daily', label: 'Every single day', desc: 'Daily shipping & AI-assisted building' },
  { id: 'few_times_week', label: '4–5 days a week', desc: 'Consistent evening & side-project flow' },
  { id: 'weekends', label: 'Weekends & late nights', desc: 'Focused weekend build marathons' },
  { id: 'inspiration', label: 'Whenever an idea hits', desc: 'Spontaneous prototype sprints' },
  { id: 'hackathons', label: 'During sprints & hackathons', desc: 'Fast 48-hour launch bursts' },
  { id: 'exploring', label: 'Just getting started', desc: 'Exploring my first vibe-coded builds' },
];

const TOOL_CHOICES = [
  'Cursor',
  'Claude Code',
  'Lovable',
  'Windsurf',
  'v0 by Vercel',
  'Bolt.new',
  'GitHub Copilot',
  'Replit Agent',
];

const PERSONA_OPTIONS: { id: BuilderExperience; label: string; desc: string }[] = [
  { id: 'indie_hacker', label: 'Indie Hacker', desc: 'Shipping solo products fast' },
  { id: 'full_stack', label: 'Full-Stack Engineer', desc: 'End-to-end systems & UI' },
  { id: 'designer', label: 'UI / UX Designer', desc: 'Turning pixels into live apps' },
  { id: 'founder', label: 'Startup Founder', desc: 'Validating & launching MVPs' },
  { id: 'student', label: 'Student / Learner', desc: 'Learning by building real things' },
  { id: 'pm', label: 'Product Manager', desc: 'Prototyping specs interactively' },
  { id: 'creative_tech', label: 'Creative Technologist', desc: 'Animations, audio & visual experiments' },
  { id: 'no_code', label: 'No-Code Builder', desc: 'Building software without traditional boilerplate' },
];

const BUILDING_FOCUS_OPTIONS = [
  'SaaS & Web Apps',
  'AI Agents & Automations',
  'Mobile Apps (iOS / Android)',
  'Developer Tools & CLIs',
  'Games & Interactive 3D',
  'E-commerce & Marketplaces',
  'Browser Extensions & Plugins',
  'Portfolios & Creative Sites',
];

const STACK_CHOICES = [
  'react',
  'typescript',
  'tailwind',
  'nextjs',
  'supabase',
  'postgres',
  'node / workers',
  'python / fastapi',
  'three.js / webgl',
  'react native',
];

const INTENT_OPTIONS = [
  { id: 'find_partners', label: 'Find 1-on-1 coding partners', desc: 'Hop on live video & screen-share sprints' },
  { id: 'unstuck', label: 'Get unstuck fast on bugs', desc: 'Pair up when an error stalls momentum' },
  { id: 'share_reels', label: 'Share progress reels & updates', desc: 'Show what I built and grow an audience' },
  { id: 'ux_roast', label: 'Get honest UI / UX feedback', desc: 'Polish design before public launch' },
  { id: 'brainstorm', label: 'Brainstorm & validate ideas', desc: 'Test concepts and get adoptable proposals' },
  { id: 'clean_arch', label: 'Learn cleaner architecture', desc: 'Level up RLS, security & prompt craft' },
];

export function ProfileOnboardingModal() {
  const { profile, onboardingOpen, setOnboardingOpen, saveProfile } = useAuth();
  const [stage, setStage] = useState(1);

  const [email, setEmail] = useState(profile?.email ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');

  const [vibeFrequency, setVibeFrequency] = useState<VibeFrequency>(profile?.vibe_frequency ?? 'daily');
  const [primaryTools, setPrimaryTools] = useState<string[]>(
    profile?.primary_tools?.length ? profile.primary_tools : ['Cursor', 'Claude Code']
  );
  const [experienceLevel, setExperienceLevel] = useState<BuilderExperience>(
    profile?.experience_level ?? 'indie_hacker'
  );
  const [buildingFocus, setBuildingFocus] = useState<string[]>(
    profile?.building_focus?.length ? profile.building_focus : ['SaaS & Web Apps']
  );
  const [stackSkills, setStackSkills] = useState<string[]>(
    profile?.stack_skills?.length ? profile.stack_skills : ['react', 'typescript', 'tailwind']
  );
  const [roomIntent, setRoomIntent] = useState(profile?.room_intent ?? 'find_partners');
  const [lookingForPartner, setLookingForPartner] = useState(profile?.looking_for_partner ?? false);
  const [partnerSkills, setPartnerSkills] = useState<string[]>(
    profile?.partner_skills_needed?.length ? profile.partner_skills_needed : ['Growth']
  );
  const [partnerTime, setPartnerTime] = useState(profile?.partner_time_commitment || 'Weekend sprints');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setEmail(profile.email);
    setUsername(profile.username);
    setDisplayName(profile.display_name);
    setVibeFrequency(profile.vibe_frequency);
    if (profile.primary_tools.length) setPrimaryTools(profile.primary_tools);
    setExperienceLevel(profile.experience_level);
    if (profile.building_focus?.length) setBuildingFocus(profile.building_focus);
    if (profile.stack_skills.length) setStackSkills(profile.stack_skills);
    if (profile.room_intent) setRoomIntent(profile.room_intent);
  }, [profile]);

  if (!onboardingOpen) return null;

  const toggleMulti = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const finishOnboarding = async (overrideIntent?: string) => {
    setError(null);
    const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (cleanUser.length < 2) {
      setStage(1);
      setError('Username must be at least 2 alphanumeric characters.');
      return;
    }

    setSaving(true);
    const res = await saveProfile({
      email: email.trim(),
      username: cleanUser,
      display_name: sanitizePlainText(displayName) || cleanUser,
      bio: profile?.bio || `${buildingFocus[0] ?? 'Building'} with ${primaryTools.slice(0, 2).join(' & ')}`,
      vibe_frequency: vibeFrequency,
      primary_tools: primaryTools,
      experience_level: experienceLevel,
      building_focus: buildingFocus,
      building_goal: INTENT_OPTIONS.find((i) => i.id === (overrideIntent ?? roomIntent))?.label ?? '',
      room_intent: overrideIntent ?? roomIntent,
      stack_skills: stackSkills,
      onboarding_completed: true,
      is_adult_confirmed: true,
      looking_for_partner: lookingForPartner,
      partner_skills_needed: lookingForPartner ? partnerSkills : [],
      partner_time_commitment: lookingForPartner ? partnerTime : '',
    });
    setSaving(false);
    if (res.error) setError(res.error);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="vibe-surface-grad animate-fade-up relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#8ce619]/25 p-6 shadow-2xl space-y-6">
        <button
          type="button"
          onClick={() => setOnboardingOpen(false)}
          aria-label="Close profile setup"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Top 7-Stage Progress Bar */}
        <div className="space-y-2 pr-8">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#8ce619]">
              <UserCheck className="h-4 w-4" />
              Quick Profile Setup
            </span>
            <span className="font-mono text-yellow-300">Step {stage} of 7</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all ${
                  s <= stage ? (s === 7 ? 'bg-yellow-400' : 'bg-[#8ce619]') : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STAGE 1: Email & Handle */}
        {stage === 1 && (
          <div className="space-y-4">
            <div>
              <h2 id="onboarding-title" className="text-xl font-bold text-white">
                Claim your VibeRoom handle
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Takes 20 seconds — the next 6 steps are simple 1-tap choices.
              </p>
            </div>

            <label className="block text-xs font-medium text-zinc-300">
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#050705] px-3.5 py-2.5 text-sm text-white focus:border-[#8ce619] focus:outline-none"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-zinc-300">
                Username (@handle)
                <input
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alex_ships"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050705] px-3.5 py-2.5 text-sm text-white focus:border-[#8ce619] focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-300">
                Display Name
                <input
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050705] px-3.5 py-2.5 text-sm text-white focus:border-[#8ce619] focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}

        {/* STAGE 2: MCQ - How often do you vibe code? */}
        {stage === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">How often do you vibe code?</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {FREQUENCY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setVibeFrequency(opt.id);
                    setStage(3);
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    vibeFrequency === opt.id
                      ? 'border-[#8ce619] bg-[#8ce619]/15 text-white'
                      : 'border-white/10 bg-[#050705] text-zinc-300 hover:border-[#8ce619]/45'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="mt-0.5 text-[11px] text-zinc-400">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STAGE 3: MCQ - AI Coding Tools */}
        {stage === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-white">Which AI coding tools do you use?</h2>
              <p className="mt-1 text-xs text-zinc-400">Pick as many as you like.</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {TOOL_CHOICES.map((tool) => {
                const active = primaryTools.includes(tool);
                return (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => toggleMulti(primaryTools, setPrimaryTools, tool)}
                    className={`rounded-2xl border px-3 py-3 text-center text-xs font-semibold transition ${
                      active
                        ? 'border-[#8ce619] bg-[#8ce619]/15 text-[#9df32a]'
                        : 'border-white/10 bg-[#050705] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    {tool}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 4: MCQ - Builder Role / Persona */}
        {stage === 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">What best describes you?</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {PERSONA_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setExperienceLevel(opt.id);
                    setStage(5);
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    experienceLevel === opt.id
                      ? 'border-yellow-400 bg-yellow-400/15 text-white'
                      : 'border-white/10 bg-[#050705] text-zinc-300 hover:border-yellow-400/45'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="mt-0.5 text-[11px] text-zinc-400">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STAGE 5: MCQ - What are you building? */}
        {stage === 5 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-white">What are you mostly building?</h2>
              <p className="mt-1 text-xs text-zinc-400">Select all categories you explore.</p>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {BUILDING_FOCUS_OPTIONS.map((focus) => {
                const active = buildingFocus.includes(focus);
                return (
                  <button
                    key={focus}
                    type="button"
                    onClick={() => toggleMulti(buildingFocus, setBuildingFocus, focus)}
                    className={`rounded-2xl border px-3.5 py-3 text-left text-xs font-semibold transition ${
                      active
                        ? 'border-[#8ce619] bg-[#8ce619]/15 text-[#9df32a]'
                        : 'border-white/10 bg-[#050705] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    {focus}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 6: MCQ - Stack & Languages */}
        {stage === 6 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-white">Pick your go-to stack</h2>
              <p className="mt-1 text-xs text-zinc-400">Used to match you with 1-on-1 partners.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {STACK_CHOICES.map((sk) => {
                const active = stackSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleMulti(stackSkills, setStackSkills, sk)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-[#8ce619] bg-[#8ce619] text-[#050a03]'
                        : 'border-white/10 bg-[#050705] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    #{sk}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 7: MCQ - Primary Goal on VibeRoom */}
        {stage === 7 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">What brings you to VibeRoom today?</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {INTENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setRoomIntent(opt.id);
                    void finishOnboarding(opt.id);
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    roomIntent === opt.id
                      ? 'border-yellow-400 bg-yellow-400/15 text-white'
                      : 'border-white/10 bg-[#050705] text-zinc-300 hover:border-yellow-400/50'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="mt-0.5 text-[11px] text-zinc-400">{opt.desc}</div>
                </button>
              ))}
            </div>

            {/* Whitepaper Partner Tag Opt-In */}
            <div className="rounded-2xl border border-[#8ce619]/25 bg-[#0b0d0a] p-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[#f3efe4]">Show "Looking for a Partner" badge?</div>
                  <div className="text-[11px] text-[#9da694]">Optional — lets builders spot skills &amp; hours you want to team up on.</div>
                </div>
                <input
                  type="checkbox"
                  checked={lookingForPartner}
                  onChange={(e) => setLookingForPartner(e.target.checked)}
                  className="h-4 w-4 accent-[#8ce619]"
                />
              </label>

              {lookingForPartner && (
                <div className="grid gap-3 pt-1 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 text-[10px] font-mono uppercase text-[#9da694]">Skills Needed</div>
                    <div className="flex flex-wrap gap-1.5">
                      {['Design', 'Frontend', 'Backend', 'Growth', 'AI / Prompts'].map((sk) => {
                        const on = partnerSkills.includes(sk);
                        return (
                          <button
                            key={sk}
                            type="button"
                            onClick={() => toggleMulti(partnerSkills, setPartnerSkills, sk)}
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              on ? 'border-[#8ce619] bg-[#8ce619] text-[#0b0d0a]' : 'border-white/15 text-zinc-300'
                            }`}
                          >
                            {sk}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <label className="block text-[10px] font-mono uppercase text-[#9da694]">
                    Time Commitment
                    <select
                      value={partnerTime}
                      onChange={(e) => setPartnerTime(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#141712] px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="Weekend sprints">Weekend sprints</option>
                      <option value="5 hrs/wk">5 hrs/wk</option>
                      <option value="10 hrs/wk">10 hrs/wk</option>
                      <option value="Co-founder / Full sprint">Co-founder / Full sprint</option>
                    </select>
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        {error && <p className="text-xs text-rose-400">{error}</p>}

        {/* Footer Navigation */}
        <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
          <button
            type="button"
            disabled={stage === 1}
            onClick={() => setStage((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:text-white disabled:opacity-30"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          {stage < 7 ? (
            <button
              type="button"
              onClick={() => setStage((s) => Math.min(7, s + 1))}
              className="vibe-accent-grad inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => void finishOnboarding()}
              className="vibe-yellow-grad inline-flex items-center gap-1.5 rounded-full px-6 py-2 text-xs font-bold disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? 'Entering...' : 'Enter VibeRoom'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
