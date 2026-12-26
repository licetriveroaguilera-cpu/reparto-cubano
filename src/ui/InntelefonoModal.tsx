import { TransferApp } from './TransferApp';
import { ChannelApp } from './ChannelApp';
import { RevolicoApp } from './RevolicoApp';
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  BookOpen,
  Briefcase,
  Camera,
  Car,
  Check,
  Heart,
  Home,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Radio,
  Send,
  Settings,
  ShoppingBag,
  Trash2,
  Users,
  Video,
  Wallet,
  Wifi,
  X,
} from 'lucide-react';
import {
  CART_BUY_COST_CUP,
  ExpansionState,
  FRIEND_DEFS,
  FriendId,
  RADIO_BULLETINS,
  RadioStationId,
  VEHICLES,
} from '../data/expansionContent';
import {
  LIVE_CHAT_LINES,
  PhoneAppId,
  PhonePhoto,
  PhoneState,
  PhotoFilterId,
  STREAM_TOPICS,
} from '../data/phoneContent';

interface InntelefonoModalProps {
  transfer: React.ComponentProps<typeof TransferApp>;
  channel: React.ComponentProps<typeof ChannelApp>;
  onCallFriend: (friendId: FriendId) => void;
  market: Omit<React.ComponentProps<typeof RevolicoApp>, 'onBrowse'>;
  open: boolean;
  playerName: string;
  districtName: string;
  provinceName: string;
  day: number;
  moneyCup: number;
  usdBalance: number;
  followers: number;
  isBlackout: boolean;
  wantedLevel: number;
  circulado: boolean;
  batteryPct: number;
  currentPhase: number;
  revolicoCount: number;
  expansion: ExpansionState;
  phone: PhoneState;
  onClose: () => void;
  onCapturePhoto: (filter: PhotoFilterId, mirror: boolean) => string | null;
  onSavePhoto: (photo: PhonePhoto, publish: boolean) => void;
  onDeletePhoto: (photoId: string) => void;
  onPublishTextPost: (text: string) => void;
  onToggleLikePost: (postId: string) => void;
  onCommentPost: (postId: string, text: string) => void;
  onFinishStream: (topicLabel: string, viewers: number, durationSec: number, rewardCup: number, followersGain: number) => void;
  onSendFriendMessage: (friendId: FriendId, text: string, giftCup: number) => void;
  onChangeRadio: (station: RadioStationId) => void;
  onCycleBulletin: () => void;
  onOpenExternalApp: (
    app: 'revolico' | 'map' | 'jobs' | 'libreta' | 'transport' | 'settings' | 'avatar' | 'build' | 'life'
  ) => void;
}

const FILTERS: Array<{ id: PhotoFilterId; label: string; css: string }> = [
  { id: 'natural', label: 'Natural', css: 'none' },
  { id: 'atardecer', label: 'Atardecer', css: 'sepia(0.28) saturate(1.35) brightness(1.04)' },
  { id: 'vintage', label: 'Vintage', css: 'sepia(0.45) contrast(1.08) brightness(0.96)' },
  { id: 'bw', label: 'B&N', css: 'grayscale(1) contrast(1.15)' },
];

export const InntelefonoModal: React.FC<InntelefonoModalProps> = ({
  open,
  market,
  channel,
  transfer,
  onCallFriend,
  playerName,
  districtName,
  provinceName,
  day,
  moneyCup,
  usdBalance,
  followers,
  isBlackout,
  wantedLevel,
  circulado,
  batteryPct,
  currentPhase,
  revolicoCount,
  expansion,
  phone,
  onClose,
  onCapturePhoto,
  onSavePhoto,
  onDeletePhoto,
  onPublishTextPost,
  onToggleLikePost,
  onCommentPost,
  onFinishStream,
  onSendFriendMessage,
  onChangeRadio,
  onCycleBulletin,
  onOpenExternalApp,
}) => {
  const [app, setApp] = useState<PhoneAppId>('home');
  const [filter, setFilter] = useState<PhotoFilterId>('natural');
  const [mirror, setMirror] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [postDraft, setPostDraft] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [activeFriend, setActiveFriend] = useState<FriendId>('yosvani');
  const [chatDraft, setChatDraft] = useState('');

  // Live stream state
  const [selectedTopicId, setSelectedTopicId] = useState<string>(STREAM_TOPICS[0].id);
  const [streaming, setStreaming] = useState(false);
  const [streamSec, setStreamSec] = useState(0);
  const [streamViewers, setStreamViewers] = useState(0);
  const [streamChat, setStreamChat] = useState<Array<{ id: number; author: string; text: string }>>([]);
  const [streamPreview, setStreamPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setStreaming(false);
      setStreamSec(0);
    }
  }, [open]);

  useEffect(() => {
    if (!streaming || !open) return;
    const topic = STREAM_TOPICS.find((t) => t.id === selectedTopicId) ?? STREAM_TOPICS[0];
    const timer = window.setInterval(() => {
      setStreamSec((s) => s + 1);
      setStreamViewers((v) =>
        Math.max(
          8,
          v + Math.floor(Math.random() * 5) - 1 + Math.floor(followers / 180)
        )
      );
      if (Math.random() > 0.35) {
        const line = LIVE_CHAT_LINES[Math.floor(Math.random() * LIVE_CHAT_LINES.length)];
        setStreamChat((prev) => [
          ...prev.slice(-6),
          { id: Date.now() + Math.random(), author: line.author, text: line.text },
        ]);
      }
      if (Math.random() > 0.6) {
        const snap = onCapturePhoto('natural', false);
        if (snap) setStreamPreview(snap);
      }
    }, 1100);
    return () => window.clearInterval(timer);
    void topic;
  }, [streaming, open, selectedTopicId, followers, onCapturePhoto]);

  if (!open) return null;

  const handleExternal = (
    target: 'revolico' | 'map' | 'jobs' | 'libreta' | 'transport' | 'settings' | 'avatar' | 'build' | 'life'
  ) => {
    onClose();
    onOpenExternalApp(target);
  };

  const handleTakePhoto = () => {
    const url = onCapturePhoto(filter, mirror);
    if (url) {
      setPreviewUrl(url);
      if (!caption.trim()) {
        setCaption(isBlackout ? `Apagón en ${districtName}` : `Desde ${districtName}`);
      }
    }
  };

  const handleSaveCaptured = (publish: boolean) => {
    if (!previewUrl) return;
    const photo: PhonePhoto = {
      id: `ph_${Date.now()}`,
      dataUrl: previewUrl,
      caption: caption.trim() || `Foto en ${districtName}`,
      district: districtName,
      filter,
      createdAt: `Día ${day}`,
    };
    onSavePhoto(photo, publish);
    setPreviewUrl(null);
    setCaption('');
    if (publish) setApp('social');
  };

  const handleStartStream = () => {
    const topic = STREAM_TOPICS.find((t) => t.id === selectedTopicId) ?? STREAM_TOPICS[0];
    const snap = onCapturePhoto('natural', false);
    setStreamPreview(snap);
    setStreamViewers(topic.baseViewers + Math.floor(followers / 25));
    setStreamSec(0);
    setStreamChat([{ id: 1, author: 'Sistema', text: `Iniciaste directo: ${topic.label}` }]);
    setStreaming(true);
  };

  const handleEndStream = () => {
    const topic = STREAM_TOPICS.find((t) => t.id === selectedTopicId) ?? STREAM_TOPICS[0];
    const blackoutMult = isBlackout ? 1.25 : 1.0;
    const rewardCup = Math.max(
      15,
      Math.round((streamSec * 2.2 + streamViewers * 1.1) * topic.rewardMult * blackoutMult)
    );
    const followersGain = Math.max(3, Math.round(streamViewers * 0.35 + streamSec * 0.6));
    setStreaming(false);
    onFinishStream(topic.label, streamViewers, streamSec, rewardCup, followersGain);
    setApp('social');
  };

  const bulletin = RADIO_BULLETINS[expansion.radioIndex % RADIO_BULLETINS.length];
  const handleHandle = `@${playerName.toLowerCase().replace(/\s+/g, '_')}`;
  const isAtEtecsa = districtName.toLowerCase().includes('vedado');

  const appGrid: Array<{
    id: string;
    label: string;
    bg: string;
    icon: React.ReactNode;
    badge?: string;
    onClick: () => void;
  }> = [
    {
      id: 'camera',
      label: 'Cámara',
      bg: '#3f525c',
      icon: <Camera className="h-6 w-6 text-[#f9f0de]" />,
      onClick: () => {
        setApp('camera');
        if (!previewUrl) {
          const snap = onCapturePhoto(filter, mirror);
          if (snap) setPreviewUrl(snap);
        }
      },
    },
    {
      id: 'live',
      label: 'En Vivo',
      bg: '#9c3128',
      icon: <Video className="h-6 w-6 text-[#ffe8e3]" />,
      onClick: () => setApp('live'),
    },
    {
      id: 'social',
      label: 'El Muro',
      bg: '#2b5f7a',
      icon: <Users className="h-6 w-6 text-[#f0f7fb]" />,
      badge: `${phone.posts.length}`,
      onClick: () => setApp('social'),
    },
    {
      id: 'canal',
      label: 'Mi Canal',
      bg: '#8a2f6b',
      icon: <Video className="h-6 w-6 text-[#ffe8f6]" />,
      onClick: () => setApp('canal'),
    },
    {
      id: 'transfer',
      label: 'Transfer',
      bg: '#2f7261',
      icon: <span className="text-xl font-bold text-[#f0fff8]">$</span>,
      onClick: () => setApp('transfer'),
    },
    {
      id: 'revolico',
      label: 'Revolico',
      bg: '#b87a24',
      icon: <ShoppingBag className="h-6 w-6 text-[#fff6e0]" />,
      badge: revolicoCount > 0 ? `${revolicoCount}` : undefined,
      onClick: () => setApp('revolico'),
    },
    {
      id: 'messages',
      label: 'Mensajes',
      bg: '#296e52',
      icon: <MessageCircle className="h-6 w-6 text-[#ebfff5]" />,
      onClick: () => setApp('messages'),
    },
    {
      id: 'wallet',
      label: 'Billetera',
      bg: '#3e4c36',
      icon: <Wallet className="h-6 w-6 text-[#f2e2a0]" />,
      onClick: () => setApp('wallet'),
    },
    {
      id: 'map',
      label: 'Mapa',
      bg: '#5c4b37',
      icon: <MapPin className="h-6 w-6 text-[#f2c464]" />,
      onClick: () => handleExternal('map'),
    },
    {
      id: 'jobs',
      label: 'Empleos',
      bg: '#334e68',
      icon: <Briefcase className="h-6 w-6 text-[#dcebfb]" />,
      onClick: () => handleExternal('jobs'),
    },
    {
      id: 'radio',
      label: 'Radio',
      bg: '#8a4a33',
      icon: <Radio className="h-6 w-6 text-[#ffede3]" />,
      onClick: () => setApp('radio'),
    },
    {
      id: 'libreta',
      label: 'Libreta',
      bg: '#4b5c4d',
      icon: <BookOpen className="h-6 w-6 text-[#edf7ee]" />,
      onClick: () => handleExternal('libreta'),
    },
    {
      id: 'transport',
      label: 'Piquera',
      bg: '#6d5428',
      icon: <Car className="h-6 w-6 text-[#fff2cc]" />,
      onClick: () => handleExternal('transport'),
    },
    {
      id: 'gallery',
      label: 'Galería',
      bg: '#543c5e',
      icon: <ImageIcon className="h-6 w-6 text-[#f5ebfa]" />,
      badge: phone.photos.length > 0 ? `${phone.photos.length}` : undefined,
      onClick: () => setApp('gallery'),
    },
  ];

  const appTitle: Record<PhoneAppId, string> = {
    home: 'Innteléfono',
    camera: 'Cámara Selfie',
    live: 'Directo en Vivo',
    social: 'El Muro',
    revolico: 'Revolico',
    canal: 'Mi Canal',
    transfer: 'Transfer',
    messages: 'Mensajes',
    wallet: 'Billetera',
    radio: 'Radio Cuba',
    gallery: 'Galería y Metas',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      style={{ backgroundColor: 'rgba(12, 10, 9, 0.72)' }}
      onClick={onClose}
    >
      {/* Smartphone outer frame */}
      <div
        className="relative flex h-[min(680px,92vh)] w-[min(368px,95vw)] flex-col overflow-hidden rounded-[34px] border-[5px] border-[#3c3833] bg-[#161412] text-[#f6efe2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top phone status bar */}
        <div className="flex items-center justify-between bg-[#12100e] px-5 pb-2 pt-3 text-[10px] font-semibold text-[#e6dac3]">
          <span className="font-mono tabular-nums">Día {day}</span>
          <div className="h-3.5 w-20 rounded-full bg-[#24201c]" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <Wifi className={`h-3 w-3 ${isAtEtecsa ? 'text-[#74c6b8]' : 'text-[#c9c0b0]'}`} />
            <span className="font-mono tabular-nums">{batteryPct}%</span>
            <BatteryCharging className="h-3 w-3 text-[#74c6b8]" />
          </div>
        </div>

        {/* App top bar */}
        <div className="flex items-center justify-between border-b border-[#f2e0ba]/12 bg-[#1c1815] px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            {app !== 'home' && (
              <button
                type="button"
                onClick={() => {
                  setStreaming(false);
                  setApp('home');
                }}
                aria-label="Volver al inicio"
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="truncate font-[var(--font-display)] text-sm font-bold text-[#f9f0de]">
                {appTitle[app]}
              </h2>
              {app === 'home' && (
                <p className="truncate text-[10px] text-[#c9c0b0]">
                  ETECSA 4G · {districtName}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Guardar teléfono"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#d8cbb4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Phone Screen Content */}
        <div className="flex-1 overflow-y-auto bg-[#1b1815] p-3.5">
          {/* ── HOME SCREEN ── */}
          {app === 'home' && (
            <div className="flex flex-col gap-4">
              {/* Compact mini profile summary */}
              <div className="flex items-center justify-between rounded-xl bg-[#26211c] px-3.5 py-2.5 border border-[#f2e0ba]/12">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#f9f0de]">{playerName}</p>
                  <p className="font-mono text-[10px] tabular-nums text-[#f2c464]">
                    {moneyCup} CUP · {followers} segs
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExternal('avatar')}
                  className="rounded-md bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-[#f9f0de] hover:bg-white/20 cursor-pointer"
                >
                  Perfil
                </button>
              </div>

              {wantedLevel > 0 && (
                <div className="rounded-lg bg-[#52241f] px-3 py-2 text-[11px] text-[#ffd6cf] border border-[#e07655]/45">
                  {circulado
                    ? `Alerta PNR: estás circulado (nivel ${wantedLevel}/3). Evita las patrullas.`
                    : 'Alerta: andas prófugo sin ID. No dejes que te reconozcan.'}
                </div>
              )}

              {/* 3x4 App Grid */}
              <div className="grid grid-cols-3 gap-x-2 gap-y-4 pt-1">
                {appGrid.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="group relative flex flex-col items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#e5ab47] cursor-pointer"
                  >
                    <div
                      className="relative flex h-14 w-14 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 group-active:scale-95"
                      style={{ backgroundColor: item.bg }}
                    >
                      {item.icon}
                      {item.badge && (
                        <span className="absolute -right-1 -top-1 rounded-full bg-[#e5ab47] px-1.5 py-0.5 font-mono text-[9px] font-bold leading-none text-[#1c1712]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#e6dac3] whitespace-nowrap">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── CAMERA / SELFIE APP ── */}
          {app === 'transfer' && <TransferApp {...transfer} />}

          {app === 'canal' && <ChannelApp {...channel} />}

          {app === 'revolico' && <RevolicoApp {...market} onBrowse={() => handleExternal('revolico')} />}

          {app === 'camera' && (
            <div className="flex flex-col gap-3">
              <div className="relative overflow-hidden rounded-xl border border-[#f2e0ba]/20 bg-[#100e0d]">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Vista previa de selfie en El Reparto 3D"
                    className="h-56 w-full object-cover"
                    style={{
                      filter: FILTERS.find((f) => f.id === filter)?.css ?? 'none',
                    }}
                  />
                ) : (
                  <div className="flex h-56 flex-col items-center justify-center text-xs text-[#c9c0b0]">
                    <Camera className="mb-2 h-8 w-8 text-[#74c6b8]" />
                    <span>Toca el botón para capturar el barrio</span>
                  </div>
                )}
                <div className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-[#f9f0de]">
                  {districtName}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className="min-h-[30px] rounded-md text-[10px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor: filter === f.id ? '#e5ab47' : '#2a241f',
                      color: filter === f.id ? '#1c1712' : '#d8cbb4',
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTakePhoto}
                  className="flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#e5ab47] text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  {previewUrl ? 'Nueva foto' : 'Tomar selfie'}
                </button>
                <button
                  type="button"
                  onClick={() => setMirror((m) => !m)}
                  className="min-h-[42px] rounded-lg bg-[#2a241f] px-3 text-[11px] font-semibold text-[#f6efe2] hover:bg-[#3a332b] cursor-pointer"
                >
                  {mirror ? 'Selfie' : 'Trasera'}
                </button>
              </div>

              {previewUrl && (
                <>
                  <input
                    type="text"
                    maxLength={80}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Escribe una frase para tu foto..."
                    className="w-full rounded-lg border border-[#f2e0ba]/20 bg-[#12100e] px-3 py-2 text-xs text-[#f9f0de] placeholder-[#8f8576] focus:border-[#e5ab47] focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveCaptured(false)}
                      className="min-h-[40px] rounded-lg bg-[#2f7261] text-xs font-semibold text-[#f9f0de] hover:bg-[#3a8a76] cursor-pointer"
                    >
                      Guardar en galería
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveCaptured(true)}
                      className="min-h-[40px] rounded-lg bg-[#2b5f7a] text-xs font-bold text-[#f9f0de] hover:bg-[#357496] cursor-pointer"
                    >
                      Publicar (+segs)
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── LIVE STREAMING APP ── */}
          {app === 'live' && (
            <div className="flex flex-col gap-3">
              {!streaming ? (
                <>
                  <p className="text-xs text-[#d8cbb4]">
                    Transmite en vivo desde {districtName} para ganar seguidores, Carisma y propinas en CUP.
                  </p>
                  <div className="space-y-1.5">
                    {STREAM_TOPICS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTopicId(t.id)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: selectedTopicId === t.id ? '#5c2b26' : '#26211c',
                          border:
                            selectedTopicId === t.id
                              ? '1px solid #e07655'
                              : '1px solid rgba(242,224,186,0.12)',
                        }}
                      >
                        <span className="text-[#f9f0de]">{t.label}</span>
                        <span className="font-mono text-[10px] text-[#f2c464]">
                          ×{t.rewardMult.toFixed(2)}
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleStartStream}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#c94236] text-sm font-bold text-white hover:bg-[#d95044] cursor-pointer"
                  >
                    <Video className="h-4 w-4" />
                    Empezar directo
                  </button>
                </>
              ) : (
                <>
                  <div className="relative overflow-hidden rounded-xl border border-[#e07655]/60 bg-black">
                    {streamPreview ? (
                      <img
                        src={streamPreview}
                        alt="Transmisión en vivo del reparto"
                        className="h-52 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-52 items-center justify-center text-xs text-[#d8cbb4]">
                        Transmitiendo desde {districtName}...
                      </div>
                    )}
                    <div className="absolute left-2 top-2 flex items-center gap-2 rounded bg-[#b83228] px-2 py-0.5 text-[10px] font-bold text-white">
                      EN VIVO
                    </div>
                    <div className="absolute right-2 top-2 rounded bg-black/75 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#f9f0de]">
                      {streamViewers} viendo · {streamSec}s
                    </div>
                  </div>

                  <div className="h-36 overflow-y-auto rounded-lg bg-[#141210] p-2.5 space-y-1.5 border border-[#f2e0ba]/12">
                    {streamChat.map((c) => (
                      <p key={c.id} className="text-[11px] leading-snug text-[#f5ede0]">
                        <span className="font-bold text-[#f2c464]">{c.author}: </span>
                        {c.text}
                      </p>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleEndStream}
                    className="min-h-[44px] w-full rounded-lg bg-[#e5ab47] text-xs font-bold text-[#1c1712] hover:bg-[#f0ba5a] cursor-pointer"
                  >
                    Terminar y cobrar propinas
                  </button>
                </>
              )}
            </div>
          )}

          {/* ── SOCIAL FEED ("EL MURO") ── */}
          {app === 'social' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-lg bg-[#26211c] px-3 py-2">
                <div>
                  <p className="text-xs font-bold text-[#f9f0de]">{playerName}</p>
                  <p className="font-mono text-[10px] text-[#74c6b8]">{handleHandle}</p>
                </div>
                <div className="text-right font-mono text-[10px] tabular-nums text-[#d8cbb4]">
                  <p className="font-bold text-[#f2c464]">{followers} segs</p>
                  <p>{phone.totalStreams} directos</p>
                </div>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  maxLength={140}
                  value={postDraft}
                  onChange={(e) => setPostDraft(e.target.value)}
                  placeholder="¿Qué pasa hoy en tu barrio?"
                  className="flex-1 rounded-lg border border-[#f2e0ba]/20 bg-[#12100e] px-3 py-2 text-xs text-[#f9f0de] placeholder-[#8f8576] focus:border-[#e5ab47] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!postDraft.trim()) return;
                    onPublishTextPost(postDraft.trim());
                    setPostDraft('');
                  }}
                  className="rounded-lg bg-[#e5ab47] px-3 text-xs font-bold text-[#1c1712] cursor-pointer"
                >
                  Subir
                </button>
              </div>

              <div className="space-y-3">
                {phone.posts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-xl bg-[#24201c] p-3 border border-[#f2e0ba]/12"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div>
                        <span className="font-bold text-[#f9f0de]">{post.author}</span>{' '}
                        <span className="text-[#a99e8d]">{post.handle}</span>
                      </div>
                      <span className="text-[10px] text-[#a99e8d]">{post.timeLabel}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#f5ede0]">{post.text}</p>
                    {post.photoDataUrl && (
                      <img
                        src={post.photoDataUrl}
                        alt={post.text}
                        className="mt-2 h-36 w-full rounded-lg object-cover"
                        style={{
                          filter:
                            FILTERS.find((f) => f.id === (post.photoFilter ?? 'natural'))?.css ??
                            'none',
                        }}
                      />
                    )}
                    <div className="mt-2 flex items-center gap-4 border-t border-[#f2e0ba]/10 pt-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => onToggleLikePost(post.id)}
                        className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                          post.likedByMe ? 'text-[#f07d67]' : 'text-[#c9c0b0]'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${post.likedByMe ? 'fill-current' : ''}`} />
                        <span className="font-mono tabular-nums">{post.likes}</span>
                      </button>
                      <span className="text-[10px] text-[#a99e8d]">{post.district}</span>
                    </div>

                    {post.comments.length > 0 && (
                      <div className="mt-2 space-y-1 border-t border-[#f2e0ba]/8 pt-2">
                        {post.comments.slice(-3).map((cm, idx) => (
                          <p key={idx} className="text-[10px] text-[#d8cbb4]">
                            <strong className="text-[#f2c464]">{cm.author}: </strong>
                            {cm.text}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="mt-2 flex gap-1.5">
                      <input
                        type="text"
                        maxLength={90}
                        value={commentDrafts[post.id] ?? ''}
                        onChange={(e) =>
                          setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="Comentar..."
                        className="flex-1 rounded bg-[#141210] px-2 py-1 text-[10px] text-[#f9f0de] placeholder-[#8f8576] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const txt = (commentDrafts[post.id] ?? '').trim();
                          if (!txt) return;
                          onCommentPost(post.id, txt);
                          setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                        }}
                        className="rounded bg-white/10 px-2 py-1 text-[10px] font-semibold text-[#f9f0de] hover:bg-white/20 cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* ── MESSAGES APP ── */}
          {app === 'messages' && (
            <div className="flex flex-col gap-3">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {FRIEND_DEFS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFriend(f.id)}
                    className="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor: activeFriend === f.id ? '#2f7261' : '#26211c',
                      color: activeFriend === f.id ? '#f9f0de' : '#d8cbb4',
                    }}
                  >
                    {f.name} ({expansion.relationships[f.id] ?? 0})
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={expansion.lastChatDay[activeFriend] === day}
                onClick={() => onCallFriend(activeFriend)}
                className="min-h-[36px] rounded-lg bg-[#2f7261] text-xs font-bold text-[#f9f0de] cursor-pointer disabled:opacity-40"
              >
                Llamar · 10 CUP (una vez al día)
              </button>

              <div className="h-64 overflow-y-auto rounded-xl bg-[#12100e] p-3 space-y-2 border border-[#f2e0ba]/12">
                {(phone.threads[activeFriend] ?? []).map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.fromMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className="max-w-[85%] rounded-xl px-3 py-1.5 text-[11px] leading-snug"
                      style={{
                        backgroundColor: msg.fromMe ? '#2f7261' : '#2a241f',
                        color: '#f9f0de',
                      }}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-0.5 font-mono text-[9px] text-[#8f8576]">
                      {msg.timeLabel}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onSendFriendMessage(activeFriend, '¡Qué bolá! Pasando a saludarte.', 0)
                  }
                  className="flex-1 rounded-lg bg-[#2a241f] py-2 text-[10px] font-semibold text-[#f9f0de] hover:bg-[#3a332b] cursor-pointer"
                >
                  Saludar
                </button>
                <button
                  type="button"
                  disabled={moneyCup < 25}
                  onClick={() =>
                    onSendFriendMessage(activeFriend, 'Te mandé una recarga de 25 CUP.', 25)
                  }
                  className="flex-1 rounded-lg bg-[#e5ab47] py-2 text-[10px] font-bold text-[#1c1712] disabled:opacity-40 cursor-pointer"
                >
                  Recarga 25 CUP
                </button>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  maxLength={100}
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                  placeholder="Escribir mensaje..."
                  className="flex-1 rounded-lg border border-[#f2e0ba]/20 bg-[#12100e] px-3 py-2 text-xs text-[#f9f0de] placeholder-[#8f8576] focus:border-[#e5ab47] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!chatDraft.trim()) return;
                    onSendFriendMessage(activeFriend, chatDraft.trim(), 0);
                    setChatDraft('');
                  }}
                  aria-label="Enviar mensaje"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2f7261] text-[#f9f0de] cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* ── WALLET APP ── */}
          {app === 'wallet' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-[#243832] p-4 border border-[#74c6b8]/30">
                <p className="text-[11px] text-[#c8e8e0]">Efectivo en mano</p>
                <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-[#f2c464]">
                  {moneyCup} CUP
                </p>
                <div className="mt-3 flex justify-between border-t border-white/15 pt-2.5 text-[11px] text-[#e6f5f1]">
                  <span>USD: {usdBalance}</span>
                  <span>Caleta: {expansion.stashCup} CUP</span>
                </div>
              </div>

              <div className="rounded-xl bg-[#24201c] p-3.5 space-y-2 text-xs border border-[#f2e0ba]/12">
                <div className="flex justify-between">
                  <span className="text-[#c9c0b0]">Negocio propio</span>
                  <span className="font-semibold text-[#f9f0de]">
                    {expansion.ownsCart ? 'Carretilla activa' : 'Ninguno'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#c9c0b0]">Vivienda</span>
                  <span className="font-semibold text-[#f9f0de]">
                    {currentPhase >= 2 ? `Casa Fase ${currentPhase}/3` : `Sin casa (F${currentPhase}/3)`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#c9c0b0]">Vehículo activo</span>
                  <span className="font-semibold text-[#f9f0de]">
                    {VEHICLES.find((v) => v.id === expansion.activeVehicle)?.name ?? 'A pie'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#c9c0b0]">Solares extra</span>
                  <span className="font-mono tabular-nums font-semibold text-[#74c6b8]">
                    {expansion.ownedPlots.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#c9c0b0]">Provincia</span>
                  <span className="font-semibold text-[#f9f0de]">{provinceName}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleExternal('build')}
                  className="min-h-[40px] rounded-lg bg-[#e5ab47] text-xs font-bold text-[#1c1712] cursor-pointer"
                >
                  Ir a Solar
                </button>
                <button
                  type="button"
                  onClick={() => handleExternal('life')}
                  className="min-h-[40px] rounded-lg bg-[#2f7261] text-xs font-bold text-[#f9f0de] cursor-pointer"
                >
                  Ver Solares
                </button>
              </div>
            </div>
          )}

          {/* ── RADIO APP ── */}
          {app === 'radio' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-[#36231d] p-4 border border-[#df7d5c]/35">
                <p className="text-[10px] font-semibold text-[#f2c464]">Emisora activa</p>
                <p className="mt-1 text-base font-bold text-[#f9f0de]">
                  {expansion.radioStation === 'son'
                    ? 'Son del Reparto'
                    : expansion.radioStation === 'malecon'
                      ? 'Malecón Chill'
                      : 'Radio apagada'}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'off', label: 'Off' },
                      { id: 'son', label: 'Son' },
                      { id: 'malecon', label: 'Chill' },
                    ] as Array<{ id: RadioStationId; label: string }>
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onChangeRadio(st.id)}
                      className="min-h-[36px] rounded-lg text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor:
                          expansion.radioStation === st.id ? '#e5ab47' : 'rgba(0,0,0,0.3)',
                        color: expansion.radioStation === st.id ? '#1c1712' : '#f6efe2',
                      }}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#24201c] p-3.5 border border-[#f2e0ba]/12">
                <p className="text-[11px] font-bold text-[#f2c464]">Boletín del mercado</p>
                <p className="mt-1 text-xs leading-relaxed text-[#f5ede0]">{bulletin.headline}</p>
                <p className="mt-1.5 text-[11px] text-[#74c6b8]">{bulletin.provinceHint}</p>
                <p className="mt-2 font-mono text-[10px] tabular-nums text-[#c9c0b0]">
                  USD: {bulletin.usdRateCup} CUP · Café ×{bulletin.coffeeMult.toFixed(2)}
                </p>
                <button
                  type="button"
                  onClick={onCycleBulletin}
                  className="mt-3 min-h-[36px] w-full rounded-lg bg-white/10 text-xs font-semibold text-[#f9f0de] hover:bg-white/20 cursor-pointer"
                >
                  Sintonizar siguiente noticia
                </button>
              </div>
            </div>
          )}

          {/* ── GALLERY & GOALS APP ── */}
          {app === 'gallery' && (
            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-xs font-bold text-[#f2c464]">
                  Fotos guardadas ({phone.photos.length}/6)
                </h3>
                {phone.photos.length === 0 ? (
                  <p className="rounded-lg bg-[#24201c] p-4 text-center text-xs text-[#c9c0b0]">
                    Aún no tienes selfies. Abre la Cámara para tomar la primera.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {phone.photos.map((ph) => (
                      <div
                        key={ph.id}
                        className="overflow-hidden rounded-lg bg-[#24201c] border border-[#f2e0ba]/12"
                      >
                        <img
                          src={ph.dataUrl}
                          alt={ph.caption}
                          className="h-24 w-full object-cover"
                          style={{
                            filter: FILTERS.find((f) => f.id === ph.filter)?.css ?? 'none',
                          }}
                        />
                        <div className="flex items-center justify-between gap-1 p-1.5">
                          <span className="truncate text-[10px] text-[#f5ede0]">{ph.caption}</span>
                          <button
                            type="button"
                            onClick={() => onDeletePhoto(ph.id)}
                            aria-label="Borrar foto"
                            className="shrink-0 text-[#f07d67] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-[#f2e0ba]/12 pt-3">
                <h3 className="mb-2 text-xs font-bold text-[#74c6b8]">Notas: Metas desde cero</h3>
                <div className="space-y-1.5 text-xs">
                  {[
                    { done: expansion.ownsCart, label: 'Montar carretilla', cost: `${CART_BUY_COST_CUP} CUP` },
                    { done: currentPhase >= 1, label: 'Losa del solar (F1)', cost: '400 CUP' },
                    { done: currentPhase >= 2, label: 'Casa propia (F2)', cost: '800 CUP' },
                    { done: currentPhase >= 3, label: 'Panel solar (F3)', cost: '1500 CUP' },
                  ].map((m) => (
                    <div key={m.label} className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-2 ${m.done ? 'text-[#74c6b8]' : 'text-[#d8cbb4]'}`}>
                        <span
                          className="flex h-4 w-4 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: m.done ? '#2f7261' : 'rgba(255,255,255,0.1)',
                          }}
                        >
                          {m.done && <Check className="h-2.5 w-2.5 text-[#f9f0de]" />}
                        </span>
                        <span className={m.done ? 'line-through opacity-75' : ''}>{m.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#c9c0b0]">
                        {m.done ? 'Listo' : m.cost}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Phone Dock */}
        <div className="flex items-center justify-around border-t border-[#f2e0ba]/12 bg-[#12100e] px-4 py-2.5">
          <button
            type="button"
            onClick={() => {
              setStreaming(false);
              setApp('home');
            }}
            aria-label="Inicio del teléfono"
            className="flex flex-col items-center gap-0.5 text-[10px] text-[#d8cbb4] hover:text-[#f2c464] cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Inicio</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStreaming(false);
              setApp('camera');
              const snap = onCapturePhoto(filter, mirror);
              if (snap) setPreviewUrl(snap);
            }}
            aria-label="Abrir cámara"
            className="flex flex-col items-center gap-0.5 text-[10px] text-[#e5ab47] hover:text-[#ffd980] cursor-pointer"
          >
            <Camera className="h-4 w-4" />
            <span>Selfie</span>
          </button>
          <button
            type="button"
            onClick={() => handleExternal('settings')}
            aria-label="Ajustes"
            className="flex flex-col items-center gap-0.5 text-[10px] text-[#d8cbb4] hover:text-[#74c6b8] cursor-pointer"
          >
            <Settings className="h-4 w-4" />
            <span>Ajustes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
