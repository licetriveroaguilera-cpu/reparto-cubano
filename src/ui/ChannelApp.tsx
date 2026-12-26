import { CreatorFeed, type FeedProps } from './CreatorFeed';
import React, { useEffect, useState } from 'react';
import { PUB_COOLDOWN_MS, statsAt, type PubKind, type Publication } from '../data/channel';

const CREATORS = ['Yosvani', 'Dayana', 'Reinier', 'Mayelín'];
const SUB_PRICE = 30;

interface Props {
  feed: FeedProps;
  pubs: Publication[];
  followers: number;
  subscribers: number;
  following: string[];
  subscribedTo: string[];
  onPublish: (kind: PubKind, title: string) => void;
  onFollow: (name: string) => void;
  onSubscribe: (name: string) => void;
}

const btn = 'min-h-[34px] rounded-lg bg-[#352f29] px-3 text-xs font-bold cursor-pointer disabled:opacity-40';

export const ChannelApp: React.FC<Props> = (p) => {
  const [title, setTitle] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 2000);
    return () => window.clearInterval(timer);
  }, []);

  const waiting = p.pubs.length > 0 && now - p.pubs[0].createdAt < PUB_COOLDOWN_MS;
  const totalViews = p.pubs.reduce((sum, pub) => sum + statsAt(pub, now).views, 0);

  return (
    <div className="space-y-3 p-3 text-[#f6efe2]">
      <p className="rounded-lg bg-black/30 p-2 text-center text-xs">
        {p.followers} seguidores · {p.subscribers} suscriptores · {totalViews} vistas
      </p>
      <input
        aria-label="Título"
        placeholder="¿De qué trata?"
        maxLength={60}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="min-h-[36px] w-full rounded-lg bg-[#352f29] px-2 text-sm"
      />
      <div className="flex gap-2">
        {([['video', '🎬 Video'], ['publicacion', '📝 Publicar'], ['directo', '🔴 Directo']] as Array<[PubKind, string]>).map(([kind, label]) => (
          <button key={kind} type="button" className={`${btn} flex-1`} disabled={waiting || !title.trim()} onClick={() => { p.onPublish(kind, title.trim()); setTitle(''); setNow(Date.now()); }}>
            {label}
          </button>
        ))}
      </div>
      {waiting && <p className="text-[11px]">Espera un minuto para publicar otra vez.</p>}
      {p.pubs.map((pub, index) => {
        const s = statsAt(pub, now);
        return (
          <div key={pub.id} className="rounded-lg bg-black/30 p-2 text-xs">
            <p className="font-semibold">{s.live && <span className="text-[#ff6b5b]">EN VIVO · </span>}{pub.title}</p>
            <p className="mt-1">👁 {s.views} · 👍 {s.likes} · ❤️ {s.loves} · 😂 {s.laughs}</p>
            <p className="text-[#c9c0b0]">+{s.follows} seguidores · +{s.subs} suscriptores</p>
            {s.comments.slice(index === 0 ? -6 : -2).map((c, i) => (
              <p key={i} className="mt-1"><b>{c.name}:</b> {c.text}</p>
            ))}
          </div>
        );
      })}
      <CreatorFeed {...p.feed} />
      <p className="text-xs font-bold text-[#f2c464]">Creadores del barrio</p>
      {CREATORS.map((name) => (
        <div key={name} className="flex items-center justify-between gap-2 text-xs">
          <span>{name}</span>
          <span className="flex gap-1">
            <button type="button" className={btn} onClick={() => p.onFollow(name)}>{p.following.includes(name) ? 'Siguiendo' : 'Seguir'}</button>
            <button type="button" className={btn} disabled={p.subscribedTo.includes(name)} onClick={() => p.onSubscribe(name)}>
              {p.subscribedTo.includes(name) ? 'Suscrito' : `Suscribirse ${SUB_PRICE}`}
            </button>
          </span>
        </div>
      ))}
    </div>
  );
};
