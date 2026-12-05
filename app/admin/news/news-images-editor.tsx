'use client';

import type { ChangeEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import ImageFileInput from '../image-file-input';

type Item =
  | { id: string; type: 'existing'; key: string; url: string; removed: boolean }
  | { id: string; type: 'new'; index: number; name: string; url: string; removed: boolean };

type Props = {
  existing: Array<{ key: string; url: string }>;
  coverIndex: number;
};

const buttonClass = 'px-2 py-1 text-xs rounded border border-white/20 text-kosice-gray disabled:opacity-40';

/** Photo manager for editing an article: reorder, pick cover, remove/restore and add new photos. */
export default function NewsImagesEditor({ existing, coverIndex }: Props) {
  const [items, setItems] = useState<Item[]>(() =>
    existing.map((image) => ({ id: `existing:${image.key}`, type: 'existing', key: image.key, url: image.url, removed: false })),
  );
  const [coverId, setCoverId] = useState<string | null>(() => (existing[coverIndex] ? `existing:${existing[coverIndex].key}` : null));
  const objectUrls = useRef<string[]>([]);

  useEffect(() => () => objectUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const active = items.filter((item) => !item.removed);
  const effectiveCoverId = active.some((item) => item.id === coverId) ? coverId : active[0]?.id ?? null;

  const imagePlan = JSON.stringify(
    active.map((item) => (item.type === 'existing' ? { type: 'existing', key: item.key } : { type: 'new', index: item.index })),
  );
  const coverPosition = Math.max(0, active.findIndex((item) => item.id === effectiveCoverId));

  const onNewFiles = (event: ChangeEvent<HTMLInputElement>) => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current = [];
    const files = Array.from(event.target.files ?? []);
    const added: Item[] = files.map((file, index) => {
      const url = URL.createObjectURL(file);
      objectUrls.current.push(url);
      return { id: `new:${index}:${file.name}`, type: 'new', index, name: file.name, url, removed: false };
    });
    setItems((previous) => [...previous.filter((item) => item.type === 'existing'), ...added]);
  };

  const move = (id: string, delta: -1 | 1) => {
    setItems((previous) => {
      const visible = previous.filter((item) => !item.removed);
      const position = visible.findIndex((item) => item.id === id);
      const target = visible[position + delta];
      if (position < 0 || !target) return previous;
      const next = [...previous];
      const a = next.findIndex((item) => item.id === id);
      const b = next.findIndex((item) => item.id === target.id);
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  const toggleRemoved = (id: string) =>
    setItems((previous) => previous.map((item) => (item.id === id ? { ...item, removed: !item.removed } : item)));

  return (
    <div className="space-y-3">
      <p className="block text-sm text-kosice-gray">Fotky článku</p>
      {items.length === 0 && <p className="text-xs text-kosice-gray">Článok zatiaľ nemá fotky.</p>}
      {items.length > 0 && (
        <ul className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
          {items.map((item) => {
            const position = active.findIndex((entry) => entry.id === item.id);
            return (
              <li
                key={item.id}
                className={`flex flex-wrap items-center gap-3 rounded-lg border border-white/10 px-3 py-2 ${item.removed ? 'opacity-50' : ''}`}
              >
                <div className="relative w-24 h-16 shrink-0 overflow-hidden rounded bg-kosice-dark">
                  <Image src={item.url} alt="" fill sizes="96px" className="object-cover" unoptimized />
                </div>
                <div className="grow min-w-40">
                  <p className="text-sm text-white">
                    {item.removed ? 'Bude odstránená' : `${position + 1}. ${item.type === 'new' ? `Nová: ${item.name}` : 'Uložená fotka'}`}
                  </p>
                  {!item.removed && item.id === effectiveCoverId && <p className="text-xs text-kosice-yellow">Titulná fotka</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!item.removed && (
                    <>
                      <button type="button" onClick={() => move(item.id, -1)} disabled={position === 0} className={buttonClass}>Hore</button>
                      <button type="button" onClick={() => move(item.id, 1)} disabled={position === active.length - 1} className={buttonClass}>Dole</button>
                      <button
                        type="button"
                        onClick={() => setCoverId(item.id)}
                        className={`px-2 py-1 text-xs rounded border ${item.id === effectiveCoverId ? 'border-kosice-yellow text-kosice-yellow' : 'border-white/20 text-kosice-gray'}`}
                      >
                        Titulná
                      </button>
                    </>
                  )}
                  <button type="button" onClick={() => toggleRemoved(item.id)} className={`px-2 py-1 text-xs rounded border ${item.removed ? 'border-white/20 text-kosice-gray' : 'border-red-400/50 text-red-300'}`}>
                    {item.removed ? 'Vrátiť' : 'Odstrániť'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <label htmlFor="news-new-images" className="block text-sm text-kosice-gray">
        Pridať fotky (veľké fotky sa automaticky zmenšia)
      </label>
      <ImageFileInput
        id="news-new-images"
        name="newImages"
        multiple
        onChange={onNewFiles}
        className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white file:mr-4 file:px-3 file:py-2 file:rounded-md file:border-0 file:bg-kosice-yellow file:text-kosice-navy file:font-semibold focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
      />

      <input type="hidden" name="imagePlan" value={imagePlan} />
      <input type="hidden" name="coverPosition" value={coverPosition} />
    </div>
  );
}
