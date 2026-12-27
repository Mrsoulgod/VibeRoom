import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Ban,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flag,
  MessageSquare,
  Mic,
  MicOff,
  MonitorOff,
  MonitorUp,
  PhoneOff,
  Send,
  ShieldCheck,
  Shuffle,
  SkipForward,
  Terminal,
  UserPlus,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { WHITEBOARD_WS_URL } from '../lib/api.js';
import { EnvSafetyMemeBanner } from './BuilderMemes.js';

export interface CallChatMessage {
  id: string;
  sender: 'me' | 'partner' | 'system';
  kind: 'chat' | 'prompt_swap' | 'challenge' | 'checkpoint';
  authorName: string;
  body: string;
  createdAt: string;
}

interface PairCallStageProps {
  roomCode: string;
  myHandle?: string;
  myDisplayName?: string;
  partnerName: string;
  partnerHandle: string;
  partnerBuilding: string;
  compatScore: number;
  messages: CallChatMessage[];
  activeChallenge: string;
  secondsLeft: number;
  checkpoints: number;
  onSendMessage: (body: string, kind: 'chat' | 'prompt_swap') => void;
  onReceiveRemoteMessage?: (msg: CallChatMessage) => void;
  onSendCheers?: () => void;
  onDrawChallenge: () => void;
  onCheckpoint: () => void;
  onLeaveRoom: () => void;
  onSkipPartner?: () => void;
  onBlockPartner?: () => void;
  onReportPartner?: (reason: string) => void;
  onAddFriend?: () => void;
  isFriendAlready?: boolean;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

function getSignalWsUrl(roomCode: string, peerId: string): string {
  const base = WHITEBOARD_WS_URL.replace(/\/ws\/whiteboard\/?$/, '').replace(/\/$/, '');
  return `${base}/signal/${encodeURIComponent(roomCode)}?peerId=${encodeURIComponent(peerId)}`;
}

export function PairCallStage({
  roomCode,
  myHandle = 'me',
  myDisplayName = 'You',
  partnerName,
  partnerHandle,
  partnerBuilding,
  compatScore,
  messages,
  activeChallenge,
  secondsLeft,
  checkpoints,
  onSendMessage,
  onReceiveRemoteMessage,
  onSendCheers,
  onDrawChallenge,
  onCheckpoint,
  onLeaveRoom,
  onSkipPartner,
  onBlockPartner,
  onReportPartner,
  onAddFriend,
  isFriendAlready,
}: PairCallStageProps) {
  const peerId = useMemo(() => `p_${Math.random().toString(36).slice(2, 9)}`, []);
  const [callState, setCallState] = useState<'idle' | 'connecting' | 'connected'>('idle');
  const [keysHidden, setKeysHidden] = useState(false);
  const [friendSent, setFriendSent] = useState(false);
  const [cheersSent, setCheersSent] = useState(false);
  const [reportMsg, setReportMsg] = useState<string | null>(null);
  const [peerPresent, setPeerPresent] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [swapFocus, setSwapFocus] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [showChallengeBanner, setShowChallengeBanner] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: string; emoji: string; leftPct: number }[]>([]);

  const [draft, setDraft] = useState('');
  const [sendKind, setSendKind] = useState<'chat' | 'prompt_swap'>('chat');
  const roomWsRef = useRef<WebSocket | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);

  const spawnEmojiBurst = useCallback((emoji: string) => {
    const id = crypto.randomUUID();
    const leftPct = 18 + Math.floor(Math.random() * 64);
    setFloatingEmojis((prev) => [...prev, { id, emoji, leftPct }]);
    window.setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((e) => e.id !== id));
    }, 1500);
  }, []);

  // Instant room-scoped WebSocket for cross-browser text chat, typing & floating emojis (no cam required!)
  useEffect(() => {
    const ws = new WebSocket(getSignalWsUrl(roomCode, `chat_${peerId}`));
    roomWsRef.current = ws;

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(String(evt.data)) as {
          type?: string;
          peerId?: string;
          emoji?: string;
          senderHandle?: string;
          message?: CallChatMessage & { senderHandle?: string };
        };
        if (msg.type === 'peer-joined' || msg.type === 'room-ready') {
          if (msg.type === 'peer-joined') setPeerPresent(true);
        } else if (msg.type === 'room-chat' && msg.message) {
          if (msg.message.senderHandle !== myHandle) {
            setPartnerTyping(false);
            onReceiveRemoteMessage?.({ ...msg.message, sender: 'partner' });
          }
        } else if (msg.type === 'room-typing' && msg.senderHandle !== myHandle) {
          setPartnerTyping(true);
          if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = window.setTimeout(() => setPartnerTyping(false), 1800);
        } else if (msg.type === 'room-emoji' && msg.emoji && msg.senderHandle !== myHandle) {
          spawnEmojiBurst(msg.emoji);
        }
      } catch {
        // Ignore raw signaling packets
      }
    };

    return () => {
      ws.close();
      roomWsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode, peerId, myHandle]);

  const emitEmoji = (emoji: string) => {
    spawnEmojiBurst(emoji);
    if (roomWsRef.current?.readyState === WebSocket.OPEN) {
      roomWsRef.current.send(JSON.stringify({ type: 'room-emoji', emoji, senderHandle: myHandle }));
    }
  };

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const videoSenderRef = useRef<RTCRtpSender | null>(null);
  const lastMsgCountRef = useRef(messages.length);

  // Track unread chat count when drawer is closed
  useEffect(() => {
    if (!chatOpen && messages.length > lastMsgCountRef.current) {
      setUnreadCount((c) => c + (messages.length - lastMsgCountRef.current));
    }
    if (chatOpen) setUnreadCount(0);
    lastMsgCountRef.current = messages.length;
  }, [messages.length, chatOpen]);

  const cleanupCall = useCallback(() => {
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    camStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    camStreamRef.current = null;
    videoSenderRef.current = null;

    pcRef.current?.close();
    pcRef.current = null;

    wsRef.current?.close();
    wsRef.current = null;

    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    setScreenSharing(false);
    setPeerPresent(false);
    setCallState('idle');
  }, []);

  useEffect(() => {
    return () => cleanupCall();
  }, [cleanupCall]);

  const attachLocalPreview = (stream: MediaStream | null) => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }
  };

  const createPeerConnection = useCallback((ws: WebSocket, localStream: MediaStream) => {
    const pc = new RTCPeerConnection(RTC_CONFIG);

    localStream.getTracks().forEach((track) => {
      const sender = pc.addTrack(track, localStream);
      if (track.kind === 'video') {
        videoSenderRef.current = sender;
      }
    });

    pc.ontrack = (evt) => {
      const remoteStream = evt.streams[0];
      if (remoteVideoRef.current && remoteStream) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
      setPeerPresent(true);
      setCallState('connected');
    };

    pc.onicecandidate = (evt) => {
      if (evt.candidate && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'ice-candidate', candidate: evt.candidate }));
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setCallState('connected');
        setPeerPresent(true);
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        setPeerPresent(false);
      }
    };

    pcRef.current = pc;
    return pc;
  }, []);

  const startCall = useCallback(async () => {
    if (callState !== 'idle') return;
    setStatusNote(null);
    setCallState('connecting');

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    } catch {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
        setCamOn(false);
        setStatusNote('Camera unavailable — joined with audio.');
      } catch {
        setStatusNote('Camera & mic unavailable or blocked. Use Share Screen or open in a browser with mic/cam.');
        stream = new MediaStream();
        setCamOn(false);
        setMicOn(false);
      }
    }

    camStreamRef.current = stream;
    attachLocalPreview(stream);

    const ws = new WebSocket(getSignalWsUrl(roomCode, peerId));
    wsRef.current = ws;
    const pc = createPeerConnection(ws, stream);

    ws.onopen = () => {
      setCallState('connected');
    };

    ws.onerror = () => {
      setStatusNote('Signaling server unreachable at ws://localhost:4001. Local preview active.');
    };

    ws.onmessage = async (evt) => {
      const msg = JSON.parse(String(evt.data)) as {
        type: string;
        sdp?: RTCSessionDescriptionInit;
        candidate?: RTCIceCandidateInit;
      };

      if (msg.type === 'peer-joined') {
        setPeerPresent(true);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        ws.send(JSON.stringify({ type: 'offer', sdp: offer }));
      } else if (msg.type === 'offer' && msg.sdp) {
        setPeerPresent(true);
        await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(JSON.stringify({ type: 'answer', sdp: answer }));
      } else if (msg.type === 'answer' && msg.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
      } else if (msg.type === 'ice-candidate' && msg.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(msg.candidate)).catch(() => undefined);
      } else if (msg.type === 'peer-left') {
        setPeerPresent(false);
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      }
    };
  }, [callState, createPeerConnection, peerId, roomCode]);

  const toggleMic = () => {
    const next = !micOn;
    camStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setMicOn(next);
  };

  const toggleCam = () => {
    const next = !camOn;
    camStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setCamOn(next);
  };

  const toggleScreenShare = async () => {
    if (callState === 'idle') {
      await startCall();
    }
    if (screenSharing) {
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      const camTrack = camStreamRef.current?.getVideoTracks()[0] ?? null;
      if (videoSenderRef.current && camTrack) {
        await videoSenderRef.current.replaceTrack(camTrack);
      }
      attachLocalPreview(camStreamRef.current);
      setScreenSharing(false);
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: false,
      });
      const screenTrack = displayStream.getVideoTracks()[0];
      if (!screenTrack) return;

      screenStreamRef.current = displayStream;
      if (videoSenderRef.current) {
        await videoSenderRef.current.replaceTrack(screenTrack);
      } else if (pcRef.current) {
        videoSenderRef.current = pcRef.current.addTrack(screenTrack, displayStream);
      }
      attachLocalPreview(displayStream);
      setScreenSharing(true);
      setSwapFocus(true); // Expand local screen share to 1.5x view automatically

      screenTrack.onended = () => {
        const camTrack = camStreamRef.current?.getVideoTracks()[0] ?? null;
        if (videoSenderRef.current && camTrack) {
          void videoSenderRef.current.replaceTrack(camTrack);
        }
        attachLocalPreview(camStreamRef.current);
        setScreenSharing(false);
        setSwapFocus(false);
      };
    } catch {
      setStatusNote('Screen share cancelled.');
    }
  };

  const copyInvite = async () => {
    const url = `${window.location.origin}/vibe-bar?room=${encodeURIComponent(roomCode)}`;
    await navigator.clipboard?.writeText(url).catch(() => undefined);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="relative flex h-[calc(100vh-3rem)] flex-col bg-[#060806] text-zinc-100 overflow-hidden">
      {/* Top Floating Room Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#090b08]/90 px-4 py-2 text-xs">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-semibold text-white">
            <span
              className={`h-2 w-2 rounded-full ${
                callState === 'connected' ? 'animate-soft-pulse bg-lime-400' : 'bg-lime-400'
              }`}
            />
            The Vibe Bar · Table with @{partnerHandle}
          </span>
          <span className="rounded-full border border-lime-500/30 bg-lime-500/10 px-2 py-0.5 text-[10px] font-semibold text-lime-300">
            {compatScore}% Match
          </span>
          <span className="hidden text-zinc-500 md:inline truncate max-w-md">
            {partnerBuilding}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0e0e13] px-2.5 py-1 font-mono text-[11px] text-zinc-200">
            <Clock className="h-3 w-3 text-lime-400" />
            {mm}:{ss}
          </span>
          <button
            type="button"
            onClick={copyInvite}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0e0e13] px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-lime-500/50"
          >
            {copiedLink ? <Check className="h-3 w-3 text-lime-400" /> : <Copy className="h-3 w-3 text-lime-400" />}
            {copiedLink ? 'Link Copied' : `Room: ${roomCode}`}
          </button>
          {onAddFriend && (
            <button
              type="button"
              disabled={isFriendAlready || friendSent}
              onClick={() => {
                onAddFriend();
                setFriendSent(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#8ce619]/40 bg-[#8ce619]/10 px-2.5 py-1 text-[11px] font-semibold text-[#8ce619] hover:bg-[#8ce619]/20 disabled:opacity-60"
            >
              <UserPlus className="h-3 w-3" />
              {isFriendAlready ? 'Friends' : friendSent ? 'Request Sent' : 'Add Friend'}
            </button>
          )}
          {onSkipPartner && (
            <button
              type="button"
              onClick={() => {
                cleanupCall();
                onSkipPartner();
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-yellow-400/35 bg-yellow-400/10 px-2.5 py-1 text-[11px] font-semibold text-yellow-300 hover:bg-yellow-400/20"
              title="Skip to next builder"
            >
              <SkipForward className="h-3 w-3" />
              Skip
            </button>
          )}
          {onReportPartner && (
            <button
              type="button"
              onClick={() => {
                onReportPartner('Inappropriate conduct or spam in live room');
                setReportMsg('Reported to human host queue.');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#141712] px-2 py-1 text-[11px] text-zinc-300 hover:border-amber-400/50 hover:text-amber-300"
              title="Report user"
            >
              <Flag className="h-3 w-3" />
              Report
            </button>
          )}
          {onBlockPartner && (
            <button
              type="button"
              onClick={() => {
                cleanupCall();
                onBlockPartner();
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
              title="Block user immediately"
            >
              <Ban className="h-3 w-3" />
              Block
            </button>
          )}
        </div>
      </div>

      {/* Mandatory API Key / .env Screen-Share Safety Reminder */}
      <div className="px-3 pt-2">
        <EnvSafetyMemeBanner confirmed={keysHidden} onToggleConfirm={() => setKeysHidden((v) => !v)} />
        {reportMsg && (
          <div className="mt-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[11px] text-amber-200">
            {reportMsg}
          </div>
        )}
      </div>

      {/* Challenge Banner (only shown when toggled) */}
      {showChallengeBanner && (
        <div className="animate-fade-up flex items-center justify-between gap-3 border-b border-lime-500/20 bg-lime-500/10 px-4 py-2 text-xs text-emerald-100">
          <div className="flex items-center gap-2">
            <Shuffle className="h-3.5 w-3.5 shrink-0 text-lime-400" />
            <span>
              <strong>Sprint Challenge:</strong> {activeChallenge}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDrawChallenge}
              className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] hover:bg-white/20"
            >
              Next Card
            </button>
            <button
              type="button"
              onClick={() => setShowChallengeBanner(false)}
              className="text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Playful Floating Emoji Burst Layer */}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {floatingEmojis.map((fe) => (
          <span
            key={fe.id}
            className="animate-emoji-float absolute bottom-20 text-4xl drop-shadow-lg"
            style={{ left: `${fe.leftPct}%` }}
          >
            {fe.emoji}
          </span>
        ))}
      </div>

      {/* Main Split Video Stage: 1.5x Screen + 1x Full Vertical Screen + Slide-Over Chat */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 lg:flex-row">
          {/* 1.5x Primary Stage (Partner by default, or swapped to You when sharing screen) */}
          <div
            className={`relative min-h-[260px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0e09] transition-all ${
              swapFocus ? 'lg:flex-1' : 'lg:flex-[1.5]'
            } h-full`}
          >
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="h-full w-full object-contain"
            />
            {!peerPresent && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="vibe-accent-grad flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-[#050a03] shadow-lg shadow-lime-500/20">
                  {partnerName[0]?.toUpperCase() ?? 'P'}
                </div>
                <p className="mt-4 text-sm font-semibold text-white">{partnerName}</p>
                <p className="mt-1 max-w-sm text-xs text-zinc-400">
                  {callState === 'idle'
                    ? 'Click "Start Video" in the bottom dock to start a direct WebRTC call & screen share.'
                    : `Connected to room "${roomCode}". Share the room link to connect a second peer or tab.`}
                </p>
                {callState === 'idle' && (
                  <button
                    type="button"
                    onClick={startCall}
                    className="vibe-accent-grad mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-[#050a03] shadow-lg shadow-lime-500/25 transition hover:opacity-95"
                  >
                    <Video className="h-4 w-4" />
                    Start Video &amp; Audio
                  </button>
                )}
              </div>
            )}

            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg border border-white/10 bg-black/75 px-2.5 py-1 text-xs backdrop-blur-md">
              <span className="font-medium text-white">{partnerName}</span>
              <span className="text-[10px] text-zinc-400">1.5x Stage</span>
            </div>

            <button
              type="button"
              onClick={() => setSwapFocus((s) => !s)}
              title="Swap 1.5x / 1x stage sizes"
              className="absolute right-3 top-3 rounded-lg border border-white/10 bg-black/70 p-1.5 text-zinc-300 backdrop-blur-md hover:text-white"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 1x Full Vertical Stage (Your Camera / Shared Screen) */}
          <div
            className={`relative min-h-[220px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0e09] transition-all ${
              swapFocus ? 'lg:flex-[1.5]' : 'lg:flex-1'
            } h-full`}
          >
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className={`h-full w-full ${screenSharing ? 'object-contain' : 'object-cover'}`}
            />
            {callState === 'idle' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                <VideoOff className="h-7 w-7 text-zinc-600" />
                <p className="mt-2 text-xs text-zinc-500">Your vertical camera / screen tile</p>
              </div>
            )}

            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg border border-white/10 bg-black/75 px-2.5 py-1 text-xs backdrop-blur-md">
              <span className="font-medium text-white">
                {screenSharing ? 'Your Screen Share' : 'You'}
              </span>
              {!micOn && <MicOff className="h-3 w-3 text-rose-400" />}
            </div>
          </div>
        </div>

        {/* Toggleable Chat & Prompt-Swap Side Drawer (Hidden until Chat button clicked) */}
        {chatOpen && (
          <aside className="animate-fade-up flex w-full max-w-sm flex-col border-l border-white/[0.08] bg-[#090b08]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <MessageSquare className="h-4 w-4 text-lime-400" />
                Room Chat &amp; Prompt Swap
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 border-b border-white/[0.05] px-4 py-2 text-[10px] text-zinc-400">
              <ShieldCheck className="h-3 w-3 text-lime-400" />
              Messages &amp; prompts auto-scrubbed for API keys
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => {
                if (m.sender === 'system') {
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl border border-lime-500/25 bg-lime-500/10 px-3 py-2 text-xs text-emerald-200"
                    >
                      <span className="font-semibold text-lime-300">{m.authorName}: </span>
                      {m.body}
                    </div>
                  );
                }
                const isMe = m.sender === 'me';
                return (
                  <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <span className="mb-1 text-[10px] text-zinc-500">{m.authorName}</span>
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        m.kind === 'prompt_swap'
                          ? 'border border-amber-500/30 bg-[#111116] font-mono text-amber-100'
                          : isMe
                            ? 'vibe-accent-grad text-[#050a03]'
                            : 'border border-white/[0.08] bg-[#141a11] text-zinc-100'
                      }`}
                    >
                      {m.kind === 'prompt_swap' && (
                        <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase text-amber-400">
                          <Terminal className="h-3 w-3" />
                          Prompt Swap
                        </div>
                      )}
                      {m.body}
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                onSendMessage(draft, sendKind);
                setDraft('');
              }}
              className="border-t border-white/[0.07] p-3 space-y-2"
            >
              {partnerTyping && (
                <div className="font-mono text-[10px] text-[#8ce619] animate-pulse">
                  {partnerName} is typing...
                </div>
              )}
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setSendKind('chat')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                    sendKind === 'chat' ? 'bg-lime-500/20 text-lime-300' : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  Chat
                </button>
                <button
                  type="button"
                  onClick={() => setSendKind('prompt_swap')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                    sendKind === 'prompt_swap'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  Swap Prompt
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (roomWsRef.current?.readyState === WebSocket.OPEN) {
                      roomWsRef.current.send(JSON.stringify({ type: 'room-typing', senderHandle: myHandle }));
                    }
                  }}
                  placeholder={sendKind === 'prompt_swap' ? 'Paste prompt...' : 'Message partner...'}
                  className="flex-1 rounded-xl border border-white/[0.08] bg-[#141a11] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-lime-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="vibe-accent-grad rounded-xl px-3 py-2 text-[#050a03]"
                  aria-label="Send message"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </aside>
        )}
      </div>

      {statusNote && (
        <div className="border-t border-amber-500/20 bg-amber-500/10 px-4 py-1.5 text-center text-[11px] text-amber-200">
          {statusNote}
        </div>
      )}

      {/* Zoom-Style Bottom Meeting Dock */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#090b08] px-4 py-3">
        <div className="hidden items-center gap-2 text-xs text-zinc-400 sm:flex">
          <button
            type="button"
            onClick={onCheckpoint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-lime-500/30 bg-lime-500/10 px-3 py-2 text-xs font-medium text-lime-300 transition hover:bg-lime-500/20"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Checkpoint ({checkpoints})
          </button>
        </div>

        {/* Center Primary Zoom Controls */}
        <div className="mx-auto flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={callState === 'idle' ? startCall : toggleMic}
            className={`flex flex-col items-center gap-1 rounded-xl border px-3.5 py-2 text-[11px] font-medium transition ${
              micOn
                ? 'border-white/[0.1] bg-[#141a11] text-zinc-100 hover:bg-[#1a1a22]'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
            }`}
          >
            {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            <span>{micOn ? 'Mute' : 'Unmute'}</span>
          </button>

          <button
            type="button"
            onClick={callState === 'idle' ? startCall : toggleCam}
            className={`flex flex-col items-center gap-1 rounded-xl border px-3.5 py-2 text-[11px] font-medium transition ${
              camOn && callState !== 'idle'
                ? 'border-white/[0.1] bg-[#141a11] text-zinc-100 hover:bg-[#1a1a22]'
                : 'border-white/[0.1] bg-[#141a11] text-zinc-300 hover:bg-[#1a1a22]'
            }`}
          >
            {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4 text-rose-400" />}
            <span>{callState === 'idle' ? 'Start Video' : camOn ? 'Stop Video' : 'Start Video'}</span>
          </button>

          <button
            type="button"
            onClick={toggleScreenShare}
            className={`flex flex-col items-center gap-1 rounded-xl border px-3.5 py-2 text-[11px] font-medium transition ${
              screenSharing
                ? 'border-lime-500/50 bg-lime-500/15 text-lime-300'
                : 'border-white/[0.1] bg-[#141a11] text-zinc-100 hover:border-lime-500/50'
            }`}
          >
            {screenSharing ? (
              <MonitorOff className="h-4 w-4" />
            ) : (
              <MonitorUp className="h-4 w-4 text-lime-400" />
            )}
            <span>{screenSharing ? 'Stop Share' : 'Share Screen'}</span>
          </button>

          <button
            type="button"
            onClick={() => setChatOpen((o) => !o)}
            className={`relative flex flex-col items-center gap-1 rounded-xl border px-3.5 py-2 text-[11px] font-medium transition ${
              chatOpen
                ? 'border-lime-500 bg-lime-500/20 text-white'
                : 'border-white/[0.1] bg-[#141a11] text-zinc-100 hover:bg-[#1a1a22]'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span>Chat</span>
            {unreadCount > 0 && !chatOpen && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-lime-500 px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowChallengeBanner((s) => !s)}
            className={`flex flex-col items-center gap-1 rounded-xl border px-3.5 py-2 text-[11px] font-medium transition ${
              showChallengeBanner
                ? 'border-lime-500 bg-lime-500/20 text-white'
                : 'border-white/[0.1] bg-[#141a11] text-zinc-100 hover:bg-[#1a1a22]'
            }`}
          >
            <Shuffle className="h-4 w-4 text-lime-400" />
            <span>Challenge</span>
          </button>

          {/* Playful Floating Reactions & Kudos */}
          <div className="hidden items-center gap-1 rounded-xl border border-white/10 bg-[#141712] px-2 py-1.5 md:flex">
            {['🔥', '💡', '🐛', '🚀', '👏'].map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => emitEmoji(em)}
                className="rounded-lg px-1.5 py-1 text-sm transition hover:scale-125 active:scale-95"
                title={`Send ${em} to room`}
              >
                {em}
              </button>
            ))}
            {onSendCheers && (
              <button
                type="button"
                disabled={cheersSent}
                onClick={() => {
                  emitEmoji('🍻');
                  onSendCheers();
                  setCheersSent(true);
                }}
                className="ml-1 rounded-lg bg-[#facc15] px-2 py-1 font-mono text-[10px] font-black text-[#141711] disabled:opacity-55"
              >
                {cheersSent ? '✔ Cheers!' : 'Cheers +10'}
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            cleanupCall();
            onLeaveRoom();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-500"
        >
          <PhoneOff className="h-4 w-4" />
          Leave
        </button>
      </footer>
    </div>
  );
}
