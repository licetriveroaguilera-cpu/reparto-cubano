import React, { useState } from 'react';
import { videosOfDay, type VideoMemory } from '../data/social';

export interface FeedProps {
  day: number;
  subscribedTo: string[];
  memory: Record<string, VideoMemory>;
  onWatch: (key: string) => void;
  onLike: (key: string) => void;
  onComment: (key: string, text: string) => void;
}

const btn = 'min-h-[34px] rounded-lg bg-[#352f29] px-3 text-xs font-bold cursor-pointer disabled:opacity-40';

export const CreatorFeed: React.FC<FeedProps> = ({ day, subscribedTo, memory, onWatch, onLike, onComment }) => {
  const [open, setOpen] = useState('');
  const [text, setText] = useState('');

  return (
    <>
      <p className="text-xs font-bold text-[#f2c464]">Videos de hoy</p>
      {videosOfDay(day, subscribedTo).map((video) => {
        const mine = memory[video.key] ?? {};
        return (
          <div key={video.key} className="rounded-lg bg-black/30 p-2 text-xs">
            <p className="font-semibold">{video.creator}: {video.title} {video.exclusive && '⭐'}</p>
            {open !== video.key ? (
              <button type="button" className={`${btn} mt-1`} onClick={() => { setOpen(video.key); setText(''); onWatch(video.key); }}>
                ▶ {mine.seen ? 'Ver otra vez' : 'Ver'}
              </button>
            ) : (
              <>
                <p className="mt-1 rounded-lg bg-[#2b2450] p-3">{video.script}</p>
                <button type="button" className={`${btn} mt-1`} onClick={() => onLike(video.key)}>👍 {mine.liked ? 'Te gusta' : 'Me gusta'}</button>
                {mine.comments?.map((c, i) => (
                  <p key={i} className="mt-1"><b>Tú:</b> {c}<br /><b>{video.creator}:</b> ¡Gracias por comentar! 🙌</p>
                ))}
                <div className="mt-1 flex gap-1">
                  <input aria-label="Comentario" maxLength={80} value={text} onChange={(e) => setText(e.target.value)} placeholder="Comenta…" className="min-h-[34px] w-full min-w-0 rounded-lg bg-[#352f29] px-2" />
                  <button type="button" className={btn} disabled={!text.trim()} onClick={() => { onComment(video.key, text.trim()); setText(''); }}>Enviar</button>
                </div>
              </>
            )}
          </div>
        );
      })}
    </>
  );
};
