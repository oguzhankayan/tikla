"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  IconGripVertical,
  IconPencil,
  IconTrash,
  IconExternalLink,
  IconToggleLeft,
  IconToggleRight,
  IconEye,
  IconX,
  IconCopy,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { detectPlatform, APP_REGISTRY } from "@/lib/deep-link/app-registry";

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  type: "link" | "header" | "social" | "embed" | "deeplink" | "map" | "music" | "event" | "contact-form";
  clicks: number;
  active: boolean;
  scheduledStart?: string;
  scheduledEnd?: string;
  metadata?: Record<string, unknown>;
  deepLinkRate?: number | null; // 0-100, null = not applicable
}

interface LinkCardProps {
  link: LinkItem;
  index: number;
  onToggle: (id: string) => void;
  onEdit: (link: LinkItem) => void;
  onDelete: (id: string) => void;
  onDuplicate?: (link: LinkItem) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onDragOver?: (index: number) => void;
  onDragLeave?: () => void;
  isDragOver?: boolean;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

const typeVariant: Record<LinkItem["type"], "default" | "brand" | "success" | "warning" | "destructive"> = {
  link: "default",
  header: "brand",
  social: "success",
  embed: "warning",
  deeplink: "destructive",
  map: "warning",
  music: "success",
  event: "brand",
  "contact-form": "default",
};

export function LinkCard({ link, index, onToggle, onEdit, onDelete, onDuplicate, onReorder, onDragOver, onDragLeave, isDragOver, selected, onSelect }: LinkCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const prevActive = useRef(link.active);

  // Clear toggling spinner once parent updates the active state
  useEffect(() => {
    if (prevActive.current !== link.active) {
      prevActive.current = link.active;
      setIsToggling(false);
    }
  }, [link.active]);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(index));
        setIsDragging(true);
      }}
      onDragEnd={() => {
        setIsDragging(false);
        onDragLeave?.();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        onDragOver?.(index);
      }}
      onDrop={(e) => {
        e.preventDefault();
        const fromIndex = Number(e.dataTransfer.getData("text/plain"));
        if (fromIndex !== index) {
          onReorder(fromIndex, index);
        }
        onDragLeave?.();
      }}
    >
      {isDragOver && (
        <div className="h-1 rounded-full bg-brand-400 mb-2 transition-all" />
      )}
      <motion.div
        layout
        transition={{ duration: 0.12 }}
        className={cn(
          "group flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-3 sm:p-4 transition-colors sm:hover:bg-zinc-900",
          !link.active && "opacity-60",
          isDragging && "opacity-40 shadow-lg",
        )}
      >
        {/* Select checkbox (bulk mode) */}
        {onSelect && (
          <button
            onClick={() => onSelect(link.id)}
            className={cn(
              "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors min-h-[44px] min-w-[44px]",
              selected
                ? "border-brand-500 bg-brand-500"
                : "border-zinc-600 hover:border-zinc-400"
            )}
            aria-label="Seç"
          >
            {selected && <span className="block h-2.5 w-2.5 rounded-sm bg-white" />}
          </button>
        )}

        {/* Drag handle */}
        <div
          className="cursor-grab touch-none text-zinc-600 hover:text-zinc-400 transition-colors p-2.5 sm:p-1"
          aria-label="Sıralamak için sürükle"
        >
          <IconGripVertical className="h-5 w-5" />
        </div>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="truncate text-sm font-semibold text-white">
              {link.title}
            </span>
            <Badge variant={typeVariant[link.type]}>{link.type}</Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="truncate text-xs text-zinc-400">{link.url}</span>
          </div>
          <DeepLinkBadge url={link.url} />
        </div>

        {/* Click count + deep link rate */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <IconEye className="h-3.5 w-3.5" />
            <span>{link.clicks.toLocaleString()}</span>
          </div>
          {link.deepLinkRate != null && link.deepLinkRate >= 0 && (
            <div className={cn(
              "hidden sm:flex items-center gap-1 text-xs font-medium",
              link.deepLinkRate >= 80 ? "text-[var(--color-success-text)]" :
              link.deepLinkRate >= 50 ? "text-[var(--color-warning-text)]" :
              "text-zinc-500"
            )}>
              <span>✓</span>
              <span>Deep link %{link.deepLinkRate}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <button
            onClick={() => { setIsToggling(true); onToggle(link.id); }}
            disabled={isToggling || isDeleting}
            className="rounded-lg p-2.5 sm:p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={link.active ? "Bağlantıyı devre dışı bırak" : "Bağlantıyı etkinleştir"}
          >
            {isToggling ? (
              <span className="block h-5 w-5 rounded-full border-2 border-zinc-500 border-t-transparent animate-spin" />
            ) : link.active ? (
              <IconToggleRight className="h-5 w-5 text-brand-600" />
            ) : (
              <IconToggleLeft className="h-5 w-5" />
            )}
          </button>

          <button
            onClick={() => onEdit(link)}
            className="rounded-lg p-2.5 sm:p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-300 transition-colors"
            aria-label="Bağlantıyı düzenle"
          >
            <IconPencil className="h-4 w-4" />
          </button>

          {onDuplicate && (
            <button
              onClick={() => onDuplicate(link)}
              className="hidden sm:block rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-300 transition-colors"
              aria-label="Kopyala"
            >
              <IconCopy className="h-4 w-4" />
            </button>
          )}

          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:block rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-300 transition-colors"
            aria-label="Bağlantıyı aç"
          >
            <IconExternalLink className="h-4 w-4" />
          </a>

          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => { setIsDeleting(true); onDelete(link.id); }}
                disabled={isDeleting}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-[var(--color-danger-light)] text-[var(--color-danger-text)] hover:bg-[var(--color-danger)]/25 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                aria-label="Silmeyi onayla"
              >
                {isDeleting ? <span className="block h-3 w-3 rounded-full border-2 border-rose-400 border-t-transparent animate-spin" /> : null}
                Sil
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg p-2.5 sm:p-1.5 text-zinc-400 hover:bg-white/5 transition-colors"
                aria-label="İptal"
              >
                <IconX className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="rounded-lg p-2.5 sm:p-1.5 text-zinc-400 hover:bg-[var(--color-danger-light)] hover:text-[var(--color-danger-text)] transition-colors"
              aria-label="Bağlantıyı sil"
            >
              <IconTrash className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function DeepLinkBadge({ url }: { url: string }) {
  const platform = detectPlatform(url);
  if (!platform) return null;

  const config = APP_REGISTRY[platform];
  if (!config) return null;

  return (
    <div className="mt-1 flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400/80">
        {config.name} · Deep link aktif
      </span>
    </div>
  );
}
