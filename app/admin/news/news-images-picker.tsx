'use client';

import type { ChangeEvent } from 'react';
import { useMemo, useState } from 'react';
import ImageFileInput from '../image-file-input';

type FileRef = {
  sourceIndex: number;
  name: string;
};

export default function NewsImagesPicker() {
  const [orderedFiles, setOrderedFiles] = useState<FileRef[]>([]);
  const [coverSourceIndex, setCoverSourceIndex] = useState<number | null>(null);

  const imageOrder = useMemo(() => orderedFiles.map((file) => file.sourceIndex).join(','), [orderedFiles]);

  const onFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const next = files.map((file, sourceIndex) => ({ sourceIndex, name: file.name }));

    setOrderedFiles(next);
    setCoverSourceIndex(next.length > 0 ? next[0].sourceIndex : null);
  };

  const moveBy = (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= orderedFiles.length) {
      return;
    }

    const next = [...orderedFiles];
    const current = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = current;
    setOrderedFiles(next);
  };

  return (
    <div className="space-y-3">
      <label htmlFor="news-images" className="block text-sm text-kosice-gray">
        Fotky k článku (voliteľné, môže byť viac; veľké fotky sa automaticky zmenšia)
      </label>
      <ImageFileInput
        id="news-images"
        name="images"
        multiple
        onChange={onFilesChange}
        className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white file:mr-4 file:px-3 file:py-2 file:rounded-md file:border-0 file:bg-kosice-yellow file:text-kosice-navy file:font-semibold focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
      />

      {orderedFiles.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
          <p className="text-xs text-kosice-gray">Poradie určuje galériu v článku. Titulná fotka sa používa v zozname noviniek.</p>
          {orderedFiles.map((file, index) => (
            <div key={`${file.sourceIndex}-${file.name}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2">
              <div>
                <p className="text-sm text-white">{index + 1}. {file.name}</p>
                <p className="text-xs text-kosice-gray">Zdrojový súbor #{file.sourceIndex + 1}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveBy(index, -1)}
                  disabled={index === 0}
                  className="px-2 py-1 text-xs rounded border border-white/20 text-kosice-gray disabled:opacity-40"
                >
                  Hore
                </button>
                <button
                  type="button"
                  onClick={() => moveBy(index, 1)}
                  disabled={index === orderedFiles.length - 1}
                  className="px-2 py-1 text-xs rounded border border-white/20 text-kosice-gray disabled:opacity-40"
                >
                  Dole
                </button>
                <button
                  type="button"
                  onClick={() => setCoverSourceIndex(file.sourceIndex)}
                  className={`px-2 py-1 text-xs rounded border ${
                    coverSourceIndex === file.sourceIndex
                      ? 'border-kosice-yellow text-kosice-yellow'
                      : 'border-white/20 text-kosice-gray'
                  }`}
                >
                  Titulná
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <input type="hidden" name="imageOrder" value={imageOrder} />
      <input type="hidden" name="coverSourceIndex" value={coverSourceIndex ?? ''} />
    </div>
  );
}
