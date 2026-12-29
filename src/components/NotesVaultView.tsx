'use client';

import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight, FileUp, Plus, Trash2, X } from 'lucide-react';
import { api, formatFileSize } from '../lib/api';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { VaultEntryType, VaultFilter, VaultItem } from '../types/workspace';

interface NotesVaultViewProps {
  items: VaultItem[];
  onItemsChange: (next: VaultItem[]) => void;
}

const FILTERS: { id: VaultFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'note', label: 'Notes' },
  { id: 'link', label: 'Links' },
  { id: 'pdf', label: 'PDFs' },
];

const TYPE_LABELS: Record<VaultEntryType, string> = {
  note: 'NOTE',
  link: 'LINK',
  pdf: 'PDF',
};

const DRAWER_TRANSITION = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 32,
};

function formatVaultDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
    .toUpperCase();
}

type DrawerState =
  | { mode: 'closed' }
  | { mode: 'new-note' }
  | { mode: 'edit-note'; item: VaultItem }
  | { mode: 'view-pdf'; item: VaultItem };

export function NotesVaultView({ items, onItemsChange }: NotesVaultViewProps) {
  const containerRef = useRef<HTMLElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reattachInputRef = useRef<HTMLInputElement>(null);

  const [filter, setFilter] = useState<VaultFilter>('all');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);
  const [drawer, setDrawer] = useState<DrawerState>({ mode: 'closed' });
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [activePdfUrl, setActivePdfUrl] = useState<string | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.vault-header-reveal', {
        y: 26,
        opacity: 0,
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.8,
        stagger: 0.06,
        ease: EDITORIAL_EASE,
        clearProps: 'clipPath',
      });

      gsap.from('.vault-row-reveal', {
        y: 18,
        opacity: 0,
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.7,
        stagger: 0.045,
        ease: EDITORIAL_EASE,
        delay: 0.12,
        clearProps: 'clipPath',
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (drawer.mode === 'closed') return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawer({ mode: 'closed' });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [drawer.mode]);

  const counts = useMemo(() => {
    const note = items.filter((i) => i.type === 'note').length;
    const link = items.filter((i) => i.type === 'link').length;
    const pdf = items.filter((i) => i.type === 'pdf').length;
    return { all: items.length, note, link, pdf };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.type === filter);
  }, [items, filter]);

  const openNewNote = () => {
    setDraftTitle('');
    setDraftContent('');
    setDrawer({ mode: 'new-note' });
  };

  const openItem = (item: VaultItem) => {
    if (item.type === 'link' && item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (item.type === 'note') {
      setDraftTitle(item.title);
      setDraftContent(item.content ?? '');
      setDrawer({ mode: 'edit-note', item });
      return;
    }
    if (item.type === 'pdf') {
      setActivePdfUrl(api.notes.getPdfObjectUrl(item.id));
      setDrawer({ mode: 'view-pdf', item });
    }
  };

  const handleSaveNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (drawer.mode === 'new-note') {
      const created = await api.notes.createNote({
        title: draftTitle,
        content: draftContent,
      });
      onItemsChange([created, ...items]);
      setDrawer({ mode: 'closed' });
      return;
    }

    if (drawer.mode === 'edit-note') {
      const next = await api.notes.updateNote(drawer.item.id, {
        title: draftTitle,
        content: draftContent,
      });
      onItemsChange(next);
      setDrawer({ mode: 'closed' });
    }
  };

  const handleAddLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!linkUrl.trim()) return;
    const created = await api.notes.createLink({
      url: linkUrl,
      title: linkTitle,
    });
    onItemsChange([created, ...items]);
    setLinkUrl('');
    setLinkTitle('');
  };

  const handlePdfFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const pdfs = Array.from(fileList).filter(
      (file) =>
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf'),
    );
    if (pdfs.length === 0) return;

    const uploaded: VaultItem[] = [];
    for (const file of pdfs) {
      const created = await api.notes.uploadPdf(file);
      uploaded.push(created);
    }

    const latest = uploaded[uploaded.length - 1];
    onItemsChange([...uploaded.reverse(), ...items]);
    setActivePdfUrl(api.notes.getPdfObjectUrl(latest.id));
    setDrawer({ mode: 'view-pdf', item: latest });
  };

  const handleReattachPdf = (event: ChangeEvent<HTMLInputElement>) => {
    if (drawer.mode !== 'view-pdf') return;
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = api.notes.attachPdfSessionFile(drawer.item.id, file);
    setActivePdfUrl(objectUrl);
  };

  const handleDelete = async (id: string) => {
    const next = await api.notes.remove(id);
    onItemsChange(next);
    if (
      (drawer.mode === 'edit-note' || drawer.mode === 'view-pdf') &&
      drawer.item.id === id
    ) {
      setDrawer({ mode: 'closed' });
    }
  };

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (!isDraggingPdf) setIsDraggingPdf(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDraggingPdf(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsDraggingPdf(false);
    void handlePdfFiles(event.dataTransfer.files);
  };

  return (
    <section
      ref={containerRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1600px] 2xl:px-24"
    >
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[#0a0a0a] pb-6 md:flex-row md:items-end">
        <h1 className="vault-header-reveal font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#0a0a0a]">
          NOTES &amp; PDFs
        </h1>

        <motion.button
          type="button"
          onClick={openNewNote}
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.96 }}
          transition={TACTILE_SPRING}
          className="vault-header-reveal inline-flex h-11 shrink-0 items-center gap-2 self-start bg-[#0a0a0a] px-6 font-display text-xs font-bold tracking-[0.08em] text-[#ffffff] uppercase transition-opacity hover:opacity-85 md:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Note</span>
        </motion.button>
      </div>

      <div className="vault-header-reveal mb-8 grid grid-cols-1 gap-6 border-b border-[#0a0a0a] pb-6 lg:grid-cols-12 lg:items-end">
        <form
          onSubmit={handleAddLink}
          className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end lg:col-span-7"
        >
          <div className="sm:col-span-6">
            <label className="mb-1 block font-sans text-[11px] font-bold uppercase tracking-[0.04em] text-[#0a0a0a]">
              Paste Link URL
            </label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://arxiv.org/abs/..."
              className="h-10 w-full border-b border-[#0a0a0a]/30 bg-transparent font-sans text-sm font-medium text-[#0a0a0a] placeholder:text-[#0a0a0a]/40 focus:border-[#0a0a0a] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1 block font-sans text-[11px] font-bold uppercase tracking-[0.04em] text-[#0a0a0a]">
              Label (Optional)
            </label>
            <input
              type="text"
              value={linkTitle}
              onChange={(e) => setLinkTitle(e.target.value)}
              placeholder="Reading title"
              className="h-10 w-full border-b border-[#0a0a0a]/30 bg-transparent font-sans text-sm font-medium text-[#0a0a0a] placeholder:text-[#0a0a0a]/40 focus:border-[#0a0a0a] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              transition={TACTILE_SPRING}
              className="h-10 w-full border border-[#0a0a0a] font-display text-xs font-bold tracking-[0.08em] text-[#0a0a0a] uppercase transition-colors hover:bg-[#0a0a0a] hover:text-[#ffffff]"
            >
              Save URL
            </motion.button>
          </div>
        </form>

        <div className="lg:col-span-5">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            onChange={(e) => {
              void handlePdfFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <motion.button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            animate={{
              scale: isDraggingPdf ? 0.985 : 1,
              backgroundColor: isDraggingPdf ? '#0a0a0a' : 'rgba(10, 10, 10, 0)',
              color: isDraggingPdf ? '#ffffff' : '#0a0a0a',
            }}
            whileHover={{ scale: 0.995 }}
            whileTap={{ scale: 0.98 }}
            transition={TACTILE_SPRING}
            className={`flex h-16 w-full items-center justify-between border px-4 text-left transition-colors ${
              isDraggingPdf ? 'border-[#ffffff]' : 'border-[#0a0a0a]'
            }`}
          >
            <div className="flex items-center gap-3">
              <FileUp className="h-4 w-4 shrink-0" />
              <div>
                <div className="font-display text-xs font-bold tracking-[0.06em] uppercase">
                  {isDraggingPdf ? 'Drop PDF To Upload' : 'Drop PDF or Click To Upload'}
                </div>
                <div className="font-sans text-[11px] font-medium opacity-75">
                  Instant preview inside slide-over viewer
                </div>
              </div>
            </div>
            <span className="font-display text-xs font-bold uppercase">.PDF</span>
          </motion.button>
        </div>
      </div>

      <div className="vault-header-reveal mb-2 border-b border-[#0a0a0a]">
        <LayoutGroup id="vault-filter-tabs">
          <div className="no-scrollbar flex items-center gap-7 overflow-x-auto">
            {FILTERS.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative shrink-0 pb-3 font-sans text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none ${
                    isActive ? 'text-[#0a0a0a]' : 'text-[#0a0a0a]/55 hover:text-[#0a0a0a]'
                  }`}
                >
                  <span>
                    {tab.label} ({counts[tab.id]})
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="vault-filter-underline"
                      transition={WEIGHTED_SPRING}
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#0a0a0a]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      <div className="divide-y divide-[#0a0a0a] border-b border-[#0a0a0a]">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredItems.length === 0 ? (
            <motion.div
              key="vault-empty"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={WEIGHTED_SPRING}
              className="py-12 font-sans text-sm font-semibold text-[#0a0a0a]/75"
            >
              No entries in this filter yet.
            </motion.div>
          ) : (
            filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={WEIGHTED_SPRING}
                className="vault-row-reveal group flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center sm:py-5"
              >
                <button
                  type="button"
                  onClick={() => openItem(item)}
                  className="min-w-0 flex-1 text-left focus:outline-none"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="w-11 shrink-0 font-display text-xs font-bold tracking-[0.08em] text-[#0a0a0a]/55 uppercase">
                      {TYPE_LABELS[item.type]}
                    </span>
                    <h2 className="truncate font-display text-lg font-bold uppercase tracking-[-0.02em] text-[#0a0a0a] transition-colors group-hover:text-[#FF5D00] sm:text-xl">
                      {item.title}
                    </h2>
                  </div>
                  <p className="mt-1 truncate pl-15 font-sans text-xs font-medium text-[#0a0a0a]/65 sm:text-sm">
                    {item.preview}
                  </p>
                </button>

                <div className="flex shrink-0 items-center justify-between gap-5 pl-15 sm:justify-end sm:pl-0">
                  <span className="font-sans text-xs font-bold tabular-nums text-[#0a0a0a]/60 uppercase">
                    {formatVaultDate(item.updatedAt)}
                  </span>

                  <div className="flex items-center gap-3 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                    <motion.button
                      type="button"
                      onClick={() => openItem(item)}
                      whileTap={{ scale: 0.94 }}
                      transition={TACTILE_SPRING}
                      className="inline-flex items-center gap-1 font-display text-xs font-bold text-[#0a0a0a] uppercase hover:text-[#FF5D00]"
                    >
                      <span>{item.type === 'link' ? 'Visit' : 'Open'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.9 }}
                      transition={TACTILE_SPRING}
                      aria-label={`Delete ${item.title}`}
                      className="text-[#0a0a0a]/65 transition-colors hover:text-[#0a0a0a]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {drawer.mode !== 'closed' && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawer({ mode: 'closed' })}
              className="fixed inset-0 bg-[#0a0a0a]/60"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={DRAWER_TRANSITION}
              className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-[#0a0a0a] text-[#ffffff]"
            >
              <div className="flex items-center justify-between border-b border-[#ffffff]/15 px-6 py-4">
                <span className="font-display text-xs font-bold tracking-[0.12em] text-[#FF5D00] uppercase">
                  {drawer.mode === 'new-note'
                    ? 'NEW NOTE'
                    : drawer.mode === 'edit-note'
                      ? 'NOTE EDITOR'
                      : 'PDF PREVIEW'}
                </span>

                <button
                  type="button"
                  onClick={() => setDrawer({ mode: 'closed' })}
                  aria-label="Close drawer"
                  className="text-[#ffffff]/70 transition-colors hover:text-[#ffffff]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {(drawer.mode === 'new-note' || drawer.mode === 'edit-note') && (
                <form
                  onSubmit={handleSaveNote}
                  className="flex flex-1 flex-col justify-between p-6"
                >
                  <div className="flex flex-1 flex-col gap-5">
                    <input
                      type="text"
                      required
                      autoFocus
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="Note title..."
                      className="border-b border-[#ffffff]/20 bg-transparent pb-3 font-display text-2xl font-bold uppercase tracking-[-0.02em] text-[#ffffff] placeholder:text-[#ffffff]/35 focus:border-[#FF5D00] focus:outline-none"
                    />

                    <textarea
                      value={draftContent}
                      onChange={(e) => setDraftContent(e.target.value)}
                      placeholder="Write formulas, proof sketches, or lecture takeaways..."
                      className="w-full flex-1 resize-none bg-transparent font-sans text-sm leading-relaxed text-[#ffffff]/90 placeholder:text-[#ffffff]/35 focus:outline-none"
                    />
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#ffffff]/15 pt-4">
                    {drawer.mode === 'edit-note' ? (
                      <button
                        type="button"
                        onClick={() => void handleDelete(drawer.item.id)}
                        className="font-display text-xs font-bold tracking-[0.08em] text-[#ffffff]/60 uppercase hover:text-[#FF5D00]"
                      >
                        Delete Note
                      </button>
                    ) : (
                      <span className="font-sans text-xs text-[#ffffff]/45">
                        Saved locally
                      </span>
                    )}

                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.96 }}
                      transition={TACTILE_SPRING}
                      className="bg-[#FF5D00] px-6 py-2.5 font-display text-xs font-bold tracking-[0.08em] text-[#0a0a0a] uppercase hover:opacity-90"
                    >
                      Save Note
                    </motion.button>
                  </div>
                </form>
              )}

              {drawer.mode === 'view-pdf' && (
                <div className="flex flex-1 flex-col overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ffffff]/15 px-6 py-4">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-lg font-bold uppercase text-[#ffffff]">
                        {drawer.item.title}
                      </h2>
                      <p className="mt-0.5 font-sans text-xs text-[#ffffff]/60">
                        {drawer.item.fileName} · {formatFileSize(drawer.item.fileSizeBytes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDelete(drawer.item.id)}
                      className="font-display text-xs font-bold tracking-[0.08em] text-[#ffffff]/60 uppercase hover:text-[#FF5D00]"
                    >
                      Delete PDF
                    </button>
                  </div>

                  {activePdfUrl ? (
                    <iframe
                      src={activePdfUrl}
                      title={drawer.item.title}
                      className="h-full w-full flex-1 border-0 bg-[#ffffff]"
                    />
                  ) : (
                    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                      <p className="max-w-sm font-sans text-sm text-[#ffffff]/70">
                        Session preview URL cleared on reload. Re-attach the
                        local PDF file to view it immediately.
                      </p>
                      <input
                        ref={reattachInputRef}
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={handleReattachPdf}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => reattachInputRef.current?.click()}
                        className="bg-[#FF5D00] px-5 py-2.5 font-display text-xs font-bold tracking-[0.08em] text-[#0a0a0a] uppercase"
                      >
                        Select PDF File
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
