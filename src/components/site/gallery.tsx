'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { galleryCategories, type GalleryItem } from '@/data/mock';
import { useDemo } from '@/data/demo-context';

export function Gallery({ preview = false, items: customItems }: { preview?: boolean; items?: GalleryItem[] }) {
 const { galleryItems } = useDemo();
 const [category, setCategory] = useState('Tümü');
 const [selected, setSelected] = useState<number | null>(null);
 const [touch, setTouch] = useState<number | null>(null);
 const opener = useRef<HTMLButtonElement | null>(null);
 const tiles = useRef<Array<HTMLButtonElement | null>>([]);
 const reduced = useReducedMotion();
 const all = (customItems || galleryItems).filter(item => item.published);
 const filtered = (category === 'Tümü' ? all : all.filter(item => item.category === category)).slice(0, preview ? 4 : 100);
 const current = selected === null ? undefined : filtered[selected];
 const description = (item: GalleryItem) => item.alt?.trim() || item.title;
 const move = (direction: number) => setSelected(index => index === null || filtered.length === 0 ? null : (index + direction + filtered.length) % filtered.length);
 const keyboardIndex = (key: string, index: number): number | null => {
  if (!filtered.length) return null;
  if (key === 'ArrowRight') return (index + 1) % filtered.length;
  if (key === 'ArrowLeft') return (index - 1 + filtered.length) % filtered.length;
  if (key === 'Home') return 0;
  if (key === 'End') return filtered.length - 1;
  return null;
 };
 const onTileKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
  const next = keyboardIndex(event.key, index);
  if (next === null || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  tiles.current[next]?.focus();
 };
 return <>
  {!preview && <div className="filter-bar" role="group" aria-label="Galeri kategorileri">{galleryCategories.map(c => <Button variant={category === c ? 'selected' : 'filter'} key={c} aria-pressed={category === c} onClick={() => { setCategory(c); setSelected(null); }}>{c}</Button>)}</div>}
  <div className="gallery-grid">{filtered.map((item, index) => <motion.div key={item.id} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .3 }}>
   <Button ref={node => { tiles.current[index] = node; }} variant="ghost" className="gallery-tile" aria-label={`${description(item)} — görseli aç`} aria-haspopup="dialog" onKeyDown={event => onTileKeyDown(event, index)} onClick={event => { opener.current = event.currentTarget; setSelected(index); }}>
    <img src={item.image} alt={description(item)} loading="lazy" onLoad={event => event.currentTarget.classList.add('loaded')} />
    {item.video && <span className="play"><Play className="size-6" aria-hidden="true" /></span>}
    <span className="caption">{item.category}{item.video ? ' · Video önizlemesi' : ''}</span>
   </Button>
  </motion.div>)}</div>
  {filtered.length === 0 && <div className="empty-state">Bu kategoride yayınlanmış içerik bulunmuyor.</div>}
  <Dialog.Root open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}>
   <Dialog.Portal>
    <Dialog.Overlay className="lightbox-overlay" />
    <Dialog.Content className="lightbox-content" onCloseAutoFocus={event => { event.preventDefault(); if (opener.current?.isConnected) opener.current.focus(); }} onKeyDown={event => {
     if (selected === null || event.altKey || event.ctrlKey || event.metaKey) return;
     const next = keyboardIndex(event.key, selected);
     if (next === null) return;
     event.preventDefault();
     setSelected(next);
    }} onTouchStart={event => setTouch(event.touches[0]?.clientX ?? null)} onTouchEnd={event => {
     const end = event.changedTouches[0]?.clientX;
     if (touch !== null && end !== undefined && Math.abs(touch - end) > 40) move(touch > end ? 1 : -1);
     setTouch(null);
    }}>
     <Dialog.Title className="sr-only">{current?.title || 'Galeri'}</Dialog.Title>
     <Dialog.Description className="sr-only">{current ? description(current) : 'Çırağan salon fotoğrafı'}</Dialog.Description>
     <Button variant="imageIcon" size="icon" className="lightbox-close" onClick={() => setSelected(null)} aria-label="Görseli kapat"><X /></Button>
     <Button variant="imageIcon" size="icon" className="lightbox-prev" onClick={() => move(-1)} aria-label="Önceki görsel"><ChevronLeft /></Button>
     <AnimatePresence mode="wait">{current && <motion.div key={current.id} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <img className="lightbox-image" src={current.image} alt={description(current)} />
      {current.video && <p className="mt-3 text-xs text-center text-on-image">Örnek video önizlemesi. Gerçek salon videosu henüz eklenmedi.</p>}
     </motion.div>}</AnimatePresence>
     <Button variant="imageIcon" size="icon" className="lightbox-next" onClick={() => move(1)} aria-label="Sonraki görsel"><ChevronRight /></Button>
     <div className="lightbox-caption"><span role="status" aria-live="polite" aria-atomic="true">{current?.title} · {(selected ?? 0) + 1} / {filtered.length}</span><p className="text-[9px] text-gold">Çırağan Düğün Salonu</p></div>
    </Dialog.Content>
   </Dialog.Portal>
  </Dialog.Root>
 </>;
}
