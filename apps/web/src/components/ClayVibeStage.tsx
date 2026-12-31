import { useState } from 'react';
import { Bookmark, Heart, MessageCircle, Repeat2, Share2 } from 'lucide-react';

interface MemeFrame {
  id: string;
  handle: string;
  tag: string;
  topCaption: string;
  imageUrl: string;
  imageAlt: string;
  likes: number;
  comments: number;
  tiltClass: string;
  stampLabel: string;
  stampColor: string;
  viberoomCure: string;
}

const TOP_STRIP_MEMES: MemeFrame[] = [
  {
    id: 'zero-users',
    handle: 'vibecoder.irl',
    tag: 'Reels · Viral',
    topCaption:
      'Me at 3:14 AM refreshing analytics after shipping my "AI startup" in 4 hours (active users: 0, just me and a bot)',
    imageUrl: '/memes/meme-zero-users.jpg',
    imageAlt: 'Exhausted builder staring at flatline zero analytics at 3 AM',
    likes: 18420,
    comments: 642,
    tiltClass: '-rotate-2',
    stampLabel: 'THE REALITY',
    stampColor: 'bg-[#ff6242] text-white',
    viberoomCure:
      'Instead of refreshing empty Vercel analytics alone, drop your link in VibeRoom and get real humans testing your app within 24 hours.',
  },
  {
    id: 'ai-rewrote',
    handle: 'cursor.survivor',
    tag: 'IG Meme · Relatable',
    topCaption:
      'Me: "Fix this 1 padding bug pls" — Claude Code at 2:40 AM: "Done! I rewrote your database schema & deleted auth"',
    imageUrl: '/memes/meme-ai-rewrote-db.jpg',
    imageAlt: 'Developer holding head in panic staring at terminal screen',
    likes: 24910,
    comments: 1180,
    tiltClass: 'rotate-1',
    stampLabel: 'PAIN x100',
    stampColor: 'bg-[#facc15] text-[#141711]',
    viberoomCure:
      'Hop into a 20-minute screen-share table during The Daily Vibe Bar — another builder spots the bug in 90 seconds.',
  },
  {
    id: 'waiting-crickets',
    handle: 'indie.delulu',
    tag: 'Launch Day',
    topCaption:
      'Acting like a Silicon Valley CEO after dropping my launch link to 6 friends (nobody opened it except a pigeon)',
    imageUrl: '/memes/meme-waiting-crickets.jpg',
    imageAlt: 'Founder in sunglasses alone on bench with pigeon',
    likes: 15380,
    comments: 419,
    tiltClass: '-rotate-1',
    stampLabel: 'SEEN BY 0',
    stampColor: 'bg-[#f3eedc] text-[#141711]',
    viberoomCure:
      'Every member reviews 2 projects before posting their own — so fresh launches never vanish into an empty feed.',
  },
  {
    id: 'pixel-polish',
    handle: '4am.css.club',
    tag: 'Builder Problems',
    topCaption:
      'Spending 11 hours adjusting 2px button shadows and dark-mode gradients while 0 humans know the app exists',
    imageUrl: '/memes/meme-3am-polish.jpg',
    imageAlt: 'Developer squinting with magnifying glass at monitor at 4 AM',
    likes: 12890,
    comments: 308,
    tiltClass: 'rotate-2',
    stampLabel: '4 AM VIBES',
    stampColor: 'bg-[#8ce619] text-[#141711]',
    viberoomCure:
      'Put your unfinished build in the Vibe Bar window today — blunt UX feedback beats solo 4 AM pixel-pushing.',
  },
  {
    id: 'vibe-bar-win',
    handle: 'vibebar.regular',
    tag: 'Daily 1–2 PM ET',
    topCaption:
      'POV: You finally stopped building in isolation, pulled up to The Daily Vibe Bar, and fixed onboarding live with a friend',
    imageUrl: '/memes/meme-vibe-bar-win.jpg',
    imageAlt: 'Two builders celebrating on a live video call',
    likes: 21450,
    comments: 512,
    tiltClass: '-rotate-1',
    stampLabel: 'THE FIX',
    stampColor: 'bg-[#8ce619] text-[#141711]',
    viberoomCure:
      'One global hour every day (1–2 PM ET). Meet makers, swap candid feedback, play each other’s apps & ship together.',
  },
];

const BOTTOM_STRIP_PANELS: MemeFrame[] = [
  {
    id: 'strip-p1',
    handle: 'panel 01 · friday night',
    tag: 'Stage 1',
    topCaption: 'Friday: "Gonna build an entire SaaS with AI before Sunday!" (writes 14 prompts, zero marketing)',
    imageUrl: '/memes/meme-3am-polish.jpg',
    imageAlt: 'Builder tweaking UI late at night',
    likes: 9400,
    comments: 144,
    tiltClass: 'rotate-1',
    stampLabel: 'PANEL 01',
    stampColor: 'bg-[#facc15] text-[#141711]',
    viberoomCure: 'Step 1 is easy now — VibeRoom handles Steps 2, 3, and 4 so real people actually try what you built.',
  },
  {
    id: 'strip-p2',
    handle: 'panel 02 · saturday 2am',
    tag: 'Stage 2',
    topCaption: 'Saturday 2 AM: "Wait why did my auth magic link + database just explode?!"',
    imageUrl: '/memes/meme-ai-rewrote-db.jpg',
    imageAlt: 'Panicking at broken terminal',
    likes: 11230,
    comments: 291,
    tiltClass: '-rotate-2',
    stampLabel: 'PANEL 02',
    stampColor: 'bg-[#ff6242] text-white',
    viberoomCure: 'Pair up in 1 click inside The Vibe Bar or tag #RoastMyApp to unblock tricky bugs with peers.',
  },
  {
    id: 'strip-p3',
    handle: 'panel 03 · launch morning',
    tag: 'Stage 3',
    topCaption: 'Sunday morning: Hit deploy, post "feedback appreciated 🙏", watch traffic stay at a crisp 0.',
    imageUrl: '/memes/meme-zero-users.jpg',
    imageAlt: 'Staring at empty traffic line',
    likes: 19840,
    comments: 730,
    tiltClass: 'rotate-2',
    stampLabel: 'PANEL 03',
    stampColor: 'bg-[#f3eedc] text-[#141711]',
    viberoomCure: 'Give-before-you-get guarantees real eyes: review two peers and climb the Showcase Spotlight.',
  },
  {
    id: 'strip-p4',
    handle: 'panel 04 · sunday vibe bar',
    tag: 'Stage 4',
    topCaption: 'Sunday Vibe Bar: 2 builders test it live on screen share, spot the bug, and stay friends for the next launch.',
    imageUrl: '/memes/meme-vibe-bar-win.jpg',
    imageAlt: 'Builders laughing and fist bumping on video call',
    likes: 27300,
    comments: 890,
    tiltClass: '-rotate-1',
    stampLabel: 'PANEL 04',
    stampColor: 'bg-[#8ce619] text-[#141711]',
    viberoomCure: 'Join free, post your deployed link & core features, and get real human users within 24 hours.',
  },
];

function formatCompact(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

interface ClayVibeStageProps {
  /** Scroll progress across the Hero section [0 .. 1] */
  progress: number;
}

/**
 * Out-of-the-box Dual Instagram-Native Meme Strip Choreography:
 * Counter-scrolling 35mm filmstrip + IG-native meme caption cards featuring candid photography
 * and viral "built with AI -> 0 users" humor. Hover pauses any strip; click pins the VibeRoom cure.
 */
export function ClayVibeStage({ progress }: ClayVibeStageProps) {
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedMeme, setSelectedMeme] = useState<MemeFrame>(TOP_STRIP_MEMES[0]!);

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Scroll-coupled horizontal parallax shift across both tilted strips
  const scrollShiftTop = Math.round(-progress * 110);
  const scrollShiftBottom = Math.round(progress * 95);

  const renderCard = (item: MemeFrame, keyPrefix: string) => {
    const isLiked = likedIds.includes(item.id);
    const isSaved = savedIds.includes(item.id);
    const isActive = selectedMeme.id === item.id;
    const likeCount = item.likes + (isLiked ? 1 : 0);

    return (
      <div
        key={`${keyPrefix}-${item.id}`}
        role="button"
        tabIndex={0}
        onClick={() => setSelectedMeme(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedMeme(item);
          }
        }}
        className={`group relative mx-2.5 w-[275px] shrink-0 cursor-pointer overflow-hidden border-2 bg-[#f3eedc] text-[#141711] transition-all duration-200 hover:rotate-0 hover:-translate-y-1.5 sm:w-[305px] ${
          item.tiltClass
        } vibe-zine-cut ${
          isActive
            ? 'border-[#8ce619] shadow-[6px_6px_0px_#8ce619]'
            : 'border-[#141711] shadow-[5px_5px_0px_#000000]'
        }`}
      >
        {/* Native IG Top Author Bar */}
        <div className="flex items-center justify-between border-b border-black/10 bg-white px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="vibe-story-ring flex h-6 w-6 items-center justify-center rounded-full p-[1.5px]">
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#141711] font-mono text-[9px] font-black text-[#8ce619]">
                {item.handle[0]?.toUpperCase()}
              </span>
            </span>
            <div className="leading-none">
              <div className="text-[11px] font-black text-[#141711]">@{item.handle}</div>
              <div className="font-mono text-[9px] text-neutral-500">{item.tag}</div>
            </div>
          </div>

          <span
            className={`rotate-2 rounded border border-[#141711] px-1.5 py-0.5 font-mono text-[9px] font-black ${item.stampColor}`}
          >
            {item.stampLabel}
          </span>
        </div>

        {/* Classic Viral IG Meme White Caption Header */}
        <div className="bg-white px-3 pb-2.5 pt-2 text-[12px] font-extrabold leading-snug text-[#141711]">
          {item.topCaption}
        </div>

        {/* Candid Meme Photo */}
        <div className="relative h-44 w-full overflow-hidden border-y border-black/15 bg-[#090c08]">
          <img
            src={item.imageUrl}
            alt={item.imageAlt}
            loading="eager"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/45 to-transparent" />
          <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#facc15]">
            tap for VibeRoom fix
          </span>
        </div>

        {/* IG-Native Bottom Reaction Strip */}
        <div className="flex items-center justify-between bg-[#fffdf7] px-3 py-2 text-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => toggleLike(item.id, e)}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-bold transition hover:scale-110"
              aria-label={`Like meme ${item.handle}`}
            >
              <Heart
                className={`h-4 w-4 ${
                  isLiked ? 'fill-[#ff6242] text-[#ff6242]' : 'text-[#141711]'
                }`}
              />
              <span>{formatCompact(likeCount)}</span>
            </button>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-neutral-700">
              <MessageCircle className="h-3.5 w-3.5" />
              {item.comments}
            </span>
            <Share2 className="h-3.5 w-3.5 text-neutral-600" />
          </div>

          <button
            type="button"
            onClick={(e) => toggleSave(item.id, e)}
            aria-label={`Bookmark meme ${item.handle}`}
            className="transition hover:scale-110"
          >
            <Bookmark
              className={`h-4 w-4 ${
                isSaved ? 'fill-[#141711] text-[#141711]' : 'text-neutral-700'
              }`}
            />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full overflow-hidden bg-[#070907] select-none">
      {/* Caution Stripe Top Trim */}
      <div className="vibe-caution-strip w-full" />

      <div className="relative py-8 space-y-5">
        {/* Subtle warm editorial corner washes */}
        <div
          className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(250,204,21,0.12), transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(140,230,25,0.14), transparent 70%)' }}
        />

        {/* FULL-BLEED TOP FILMSTRIP TRACK */}
        <div
          className="strip-wrap relative -mx-8 -rotate-1 border-y-2 border-[#f3eedc]/15 bg-[#121610]/90 py-2.5 shadow-xl"
          style={{
            transform: `translate3d(${scrollShiftTop}px, 0, 0) rotate(-1deg)`,
            transition: 'transform 120ms ease-out',
          }}
        >
          <div className="vibe-film-perfs mb-2.5 opacity-60" />
          <div className="overflow-hidden">
            <div className="animate-strip-left items-center py-1">
              {[...TOP_STRIP_MEMES, ...TOP_STRIP_MEMES].map((item, idx) =>
                renderCard(item, idx < TOP_STRIP_MEMES.length ? 'topA' : 'topB')
              )}
            </div>
          </div>
          <div className="vibe-film-perfs mt-2.5 opacity-60" />
        </div>

        {/* FULL-BLEED BOTTOM FILMSTRIP TRACK */}
        <div
          className="strip-wrap relative -mx-8 rotate-1 border-y-2 border-[#8ce619]/25 bg-[#0e130c]/95 py-2.5 shadow-xl"
          style={{
            transform: `translate3d(${scrollShiftBottom - 80}px, 0, 0) rotate(1deg)`,
            transition: 'transform 120ms ease-out',
          }}
        >
          <div className="vibe-film-perfs mb-2.5 opacity-50" />
          <div className="overflow-hidden">
            <div className="animate-strip-right items-center py-1">
              {[...BOTTOM_STRIP_PANELS, ...BOTTOM_STRIP_PANELS, ...BOTTOM_STRIP_PANELS].map((item, idx) =>
                renderCard(item, `bot-${idx}`)
              )}
            </div>
          </div>
          <div className="vibe-film-perfs mt-2.5 opacity-50" />
        </div>

        {/* SMALLER NARROWER CONTRAST CARD UNDER FULL-BLEED STRIPS */}
        <div className="relative z-10 mx-auto max-w-xl px-4 pt-2">
          <div
            key={selectedMeme.id}
            className="vibe-paper-note vibe-tape-strip animate-fade-up vibe-zine-cut flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
                <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">
                  @{selectedMeme.handle} → THE CURE
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-700">
                  <Repeat2 className="h-3 w-3" /> Hover strip to pause
                </span>
              </div>
              <p className="text-xs font-bold leading-relaxed text-[#141711]">
                {selectedMeme.viberoomCure}
              </p>
            </div>
            <span className="shrink-0 -rotate-2 rounded-lg border-2 border-[#141711] bg-[#facc15] px-2.5 py-1 font-mono text-[10px] font-black text-[#141711]">
              24h Feedback
            </span>
          </div>
        </div>
      </div>

      {/* Caution Stripe Bottom Trim */}
      <div className="vibe-caution-strip w-full" />
    </div>
  );
}
