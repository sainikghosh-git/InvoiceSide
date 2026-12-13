'use client';
import { useState, useRef, useEffect } from 'react';
import { api, binary } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Field, useAction } from '@/components/ui/fields';
export function useAsset(id?: string) {
  const [file, set] = useState<{ id: string; url: string }>();
  useEffect(() => {
    if (!id) return;
    let live = true,
      url = '';
    binary('/uploads/' + id, 'image')
      .then((blob) => {
        if (live) {
          url = URL.createObjectURL(blob);
          set({ id, url });
        }
      })
      .catch(() => {
        if (live) set(undefined);
      });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);
  return id && file?.id === id ? file.url : undefined;
}
export async function upload(file: Blob, purpose: 'signature' | 'logo') {
  if (file.size > 2 * 1024 * 1024) throw Error('Choose an image up to 2 MiB.');
  const magic = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const prefix =
    file.type === 'image/png'
      ? [137, 80, 78, 71, 13, 10, 26, 10]
      : file.type === 'image/jpeg'
        ? [255, 216, 255]
        : [];
  if (!prefix.length || !prefix.every((b, i) => magic[i] === b)) throw Error('Choose a PNG or JPEG image.');
  const bmp = await createImageBitmap(file).catch(() => {
    throw Error('This image could not be read.');
  });
  const valid = bmp.width <= 2048 && bmp.height <= 2048;
  bmp.close();
  if (!valid) throw Error('Choose an image up to 2048 × 2048 pixels.');
  return (await api<{ id: string }>('/uploads?purpose=' + purpose, 'POST', file)).id;
}
export function AssetField({
  purpose,
  id,
  change,
}: {
  purpose: 'signature' | 'logo';
  id?: string;
  change: (id?: string) => void;
}) {
  const a = useAction(),
    src = useAsset(id),
    current = useRef(change);
  current.current = change;
  function send(file?: File) {
    if (file) a.run(async () => current.current(await upload(file, purpose)));
  }
  return (
    <div
      className="stack"
      tabIndex={0}
      role="group"
      aria-label={'Upload or paste ' + purpose}
      onPaste={(e) => {
        if (e.clipboardData.files.length) {
          e.preventDefault();
          send(e.clipboardData.files[0]);
        }
      }}
    >
      <Field
        label={'Upload or paste ' + purpose}
        type="file"
        accept="image/png,image/jpeg"
        disabled={a.pending}
        onChange={(e) => {
          send(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <p className="hint">PNG or JPEG · 2 MiB · 2048 × 2048 max. Focus here to paste.</p>
      {a.pending && <p role="status">Uploading…</p>}
      {id && (
        <div className="row">
          {src && <img className="asset" src={src} alt={purpose} />}
          <Button variant="outline" onClick={() => change()}>
            Remove {purpose}
          </Button>
        </div>
      )}
      {a.feedback}
    </div>
  );
}
