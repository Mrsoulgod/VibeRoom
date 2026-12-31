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

  // Scroll-coupled horizontal parallax shift across the filmstrip
  const scrollShiftTop = Math.round(-progress * 110);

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
        className={`group relative mx-3 w-[250px] shrink-0 cursor-pointer overflow-hidden border bg-[#f3eedc] text-[#141711] transition-all duration-200 hover:rotate-0 hover:-translate-y-1 sm:w-[275px] ${
          item.tiltClass
        } vibe-zine-cut ${
          isActive
            ? 'border-[#8ce619] shadow-[5px_5px_0px_#8ce619]'
            : 'border-[#141711] shadow-[4px_4px_0px_rgba(0,0,0,0.75)]'
        }`}
      >
        {/* Minimal Native IG Top Bar */}
        <div className="flex items-center justify-between border-b border-black/10 bg-white px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#141711] font-mono text-[8px] font-black text-[#8ce619]">
              {item.handle[0]?.toUpperCase()}
            </span>
            <span className="text-[11px] font-bold text-[#141711]">@{item.handle}</span>
          </div>
          <span className="font-mono text-[9px] text-neutral-400">{item.tag}</span>
        </div>

        {/* Crisp IG Meme Caption Header */}
        <div className="bg-white px-3 pb-2 pt-1.5 text-[11px] font-bold leading-snug text-[#141711]">
          {item.topCaption}
        </div>

        {/* Candid Meme Photo */}
        <div className="relative h-40 w-full overflow-hidden border-y border-black/10 bg-[#090c08]">
          <img
            src={item.imageUrl}
            alt={item.imageAlt}
            loading="eager"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>

        {/* Minimal IG Reaction Strip */}
        <div className="flex items-center justify-between bg-[#fffdf7] px-3 py-1.5 text-[11px]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => toggleLike(item.id, e)}
              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold transition hover:scale-110"
              aria-label={`Like meme ${item.handle}`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  isLiked ? 'fill-[#ff6242] text-[#ff6242]' : 'text-[#141711]'
                }`}
              />
              <span>{formatCompact(likeCount)}</span>
            </button>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-neutral-600">
              <MessageCircle className="h-3 w-3" />
              {item.comments}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => toggleSave(item.id, e)}
            aria-label={`Bookmark meme ${item.handle}`}
            className="transition hover:scale-110"
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${
                isSaved ? 'fill-[#141711] text-[#141711]' : 'text-neutral-600'
              }`}
            />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full overflow-hidden bg-[#070907] select-none py-14 space-y-6">
      {/* SINGLE COMPACT EDGE-TO-EDGE MEME FILMSTRIP */}
      <div
        className="strip-wrap relative -mx-8 border-y border-white/15 bg-[#10130e]/90 py-3 shadow-xl"
        style={{
          transform: `translate3d(${scrollShiftTop}px, 0, 0) rotate(-0.7deg)`,
          transition: 'transform 120ms ease-out',
        }}
      >
        <div className="vibe-film-perfs mb-2 opacity-45" />
        <div className="overflow-hidden">
          <div className="animate-strip-left items-center py-1">
            {[...TOP_STRIP_MEMES, ...TOP_STRIP_MEMES].map((item, idx) =>
              renderCard(item, idx < TOP_STRIP_MEMES.length ? 'topA' : 'topB')
            )}
          </div>
        </div>
        <div className="vibe-film-perfs mt-2 opacity-45" />
      </div>

      {/* ALIGNED CURE BAR UNDER MEME FILMSTRIP */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        <div
          key={selectedMeme.id}
          className="vibe-paper-note vibe-tape-strip animate-fade-up vibe-zine-cut flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
        >
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase text-neutral-700">
              <span className="rounded bg-[#141711] px-2 py-0.5 text-[#8ce619]">
                @{selectedMeme.handle} → VIBEROOM FIX
              </span>
              <span className="inline-flex items-center gap-1">
                <Repeat2 className="h-3 w-3" /> Hover strip to pause · Tap any meme
              </span>
            </div>
            <p className="text-xs font-bold leading-relaxed text-[#141711]">
              {selectedMeme.viberoomCure}
            </p>
          </div>
          <span className="shrink-0 rounded-lg border-2 border-[#141711] bg-[#facc15] px-3 py-1 font-mono text-[10px] font-black text-[#141711]">
            24h Human Feedback
          </span>
        </div>
      </div>
    </div>
  );
}
