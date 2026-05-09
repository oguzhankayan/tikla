"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  IconGripVertical,
  IconPencil,
  IconMail,
  IconMapPin,
  IconMusic,
  IconPlayerPlay,
  IconLink,
  IconEye,
  IconEyeOff,
  IconPointer,
  IconLayoutGrid,
  IconExternalLink,
  IconTrash,
  IconChartBar,
  IconLock,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import type { Link as LinkType } from "@/lib/db/schema";

export interface ContentSection {
  id: string;
  label: string;
  enabled: boolean;
  description?: string;
  isPro?: boolean;
  expandable?: boolean;
}

// ─── Sortable Section ───

export function SortableSection({
  section,
  headerContent,
  children,
}: {
  section: ContentSection;
  headerContent: React.ReactNode;
  children?: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition: isDragging ? "box-shadow 0.2s" : "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s",
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.9 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        backgroundColor: "var(--card-bg)",
        borderColor: "var(--card-border)",
      }}
      className={cn(
        "rounded-xl border",
        isDragging && "shadow-xl shadow-black/50 ring-2 ring-brand-500/40"
      )}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div
          className="cursor-grab active:cursor-grabbing touch-none"
          style={{ color: "var(--card-muted)" }}
          {...attributes}
          {...listeners}
        >
          <IconGripVertical className="h-4 w-4" />
        </div>
        {headerContent}
      </div>
      {children}
    </div>
  );
}

// ─── Layout System ───

export type LinkLayout = "vertical" | "horizontal" | "vertical-overlay" | "landscape" | "grid";

/** Map legacy size values to new layout types */
export function normalizeLayout(size?: string | null): LinkLayout {
  switch (size) {
    case "vertical":
    case "horizontal":
    case "vertical-overlay":
    case "landscape":
    case "grid":
      return size;
    case "big":
      return "vertical-overlay";
    case "small":
    case "button":
    case "medium":
    default:
      return "horizontal";
  }
}

const LAYOUT_OPTIONS: { id: LinkLayout; label: string }[] = [
  { id: "vertical", label: "Dikey" },
  { id: "horizontal", label: "Yatay" },
  { id: "vertical-overlay", label: "Dikey Kaplama" },
  { id: "landscape", label: "Yatay Görsel" },
  { id: "grid", label: "Izgara" },
];

function LayoutSelector({
  current,
  onChange,
}: {
  current: LinkLayout;
  onChange: (layout: LinkLayout) => void;
}) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-lg" style={{ backgroundColor: "var(--card-subtle, #1a1a1d)" }}>
      {LAYOUT_OPTIONS.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onChange(opt.id)}
          className={cn(
            "flex items-center justify-center rounded-md transition-all p-1",
            current === opt.id
              ? "bg-brand-500/20 text-brand-400 ring-1 ring-brand-500/40"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
          )}
          aria-label={opt.label}
          title={opt.label}
        >
          <LayoutIcon layout={opt.id} />
        </button>
      ))}
    </div>
  );
}

function LayoutIcon({ layout }: { layout: LinkLayout }) {
  return (
    <svg width="20" height="16" viewBox="0 0 20 16" fill="none" className="flex-shrink-0">
      {layout === "vertical" && (
        /* Tall portrait card — large image area, title band below */
        <>
          <rect x="3" y="0.5" width="14" height="15" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="5" y="2.5" width="10" height="7" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="5" y="11" width="8" height="1.5" rx="0.75" fill="currentColor" opacity="0.5" />
          <rect x="5" y="13.5" width="5" height="1" rx="0.5" fill="currentColor" opacity="0.25" />
        </>
      )}
      {layout === "horizontal" && (
        /* Classic link button — single row with icon + title */
        <>
          <rect x="1" y="4.5" width="18" height="7" rx="2" stroke="currentColor" strokeWidth="1" />
          <rect x="3.5" y="6.5" width="3" height="3" rx="1" fill="currentColor" opacity="0.3" />
          <rect x="8" y="7.25" width="8" height="1.5" rx="0.75" fill="currentColor" opacity="0.5" />
        </>
      )}
      {layout === "vertical-overlay" && (
        /* Tall card — image fills, title overlaid at bottom */
        <>
          <rect x="3" y="0.5" width="14" height="15" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="3" y="0.5" width="14" height="15" rx="1.5" fill="currentColor" opacity="0.1" />
          <rect x="3" y="10" width="14" height="5.5" rx="0 0 1.5 1.5" fill="currentColor" opacity="0.15" />
          <rect x="5" y="12" width="8" height="1.5" rx="0.75" fill="currentColor" opacity="0.5" />
          <rect x="5" y="14" width="5" height="0.8" rx="0.4" fill="currentColor" opacity="0.25" />
        </>
      )}
      {layout === "landscape" && (
        /* Wide card — 16:9 image on top, title band below */
        <>
          <rect x="1" y="1.5" width="18" height="13" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="1" y="1.5" width="18" height="8.5" rx="1.5 1.5 0 0" fill="currentColor" opacity="0.15" />
          <rect x="7" y="4" width="6" height="3" rx="1" fill="currentColor" opacity="0.15" />
          <rect x="3" y="11.5" width="8" height="1.5" rx="0.75" fill="currentColor" opacity="0.5" />
        </>
      )}
      {layout === "grid" && (
        /* 2-col grid — two small cards side by side */
        <>
          <rect x="1" y="1" width="8" height="14" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="11" y="1" width="8" height="14" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="2.5" y="2.5" width="5" height="5" rx="1" fill="currentColor" opacity="0.15" />
          <rect x="12.5" y="2.5" width="5" height="5" rx="1" fill="currentColor" opacity="0.15" />
          <rect x="2.5" y="9" width="5" height="1" rx="0.5" fill="currentColor" opacity="0.4" />
          <rect x="12.5" y="9" width="5" height="1" rx="0.5" fill="currentColor" opacity="0.4" />
        </>
      )}
    </svg>
  );
}

// ─── Sortable Link Card ───

export function SortableLinkCard({
  link,
  onRemove,
  onEdit,
  onToggleActive,
  onLayoutChange,
}: {
  link: LinkType;
  onRemove: () => void;
  onEdit: (link: LinkType) => void;
  onToggleActive?: (link: LinkType) => void;
  onLayoutChange?: (linkId: string, layout: LinkLayout) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const isInactive = link.isActive === false;

  const style = {
    transform: CSS.Translate.toString(transform),
    transition: isDragging ? "box-shadow 0.2s" : "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s",
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.9 : isInactive ? 0.5 : 1,
  };

  const meta = link.metadata as {
    size?: string;
    backgroundColor?: string;
    titleColor?: string;
  } | null;


  const layout = normalizeLayout(meta?.size);
  const clickCount = link.clickCount ?? 0;
  const [layoutOpen, setLayoutOpen] = useState(false);

  // ─── Type-specific badge & subtitle ───
  const TYPE_BADGES: Record<string, { label: string; color: string; bg: string; border: string; icon?: React.ReactNode }> = {
    link: { label: "Link", color: "text-blue-400", bg: "bg-blue-500/15", border: "border-blue-500/25", icon: <IconLink className="h-3 w-3" /> },
    youtube: { label: "YouTube", color: "text-red-400", bg: "bg-red-500/15", border: "border-red-500/25", icon: <IconPlayerPlay className="h-3 w-3" /> },
    "music-link": { label: "Müzik", color: "text-brand-400", bg: "bg-brand-500/15", border: "border-brand-500/25", icon: <IconMusic className="h-3 w-3" /> },
    "contact-form": { label: "Form", color: "text-brand-400", bg: "bg-brand-500/15", border: "border-brand-500/25", icon: <IconMail className="h-3 w-3" /> },
    event: { label: "Etkinlik", color: "text-amber-400", bg: "bg-amber-500/15", border: "border-amber-500/25", icon: <IconPointer className="h-3 w-3" /> },
    map: { label: "Harita", color: "text-red-400", bg: "bg-red-500/15", border: "border-red-500/25", icon: <IconMapPin className="h-3 w-3" /> },
    header: { label: "Başlık", color: "text-zinc-400", bg: "bg-zinc-500/15", border: "border-zinc-500/25" },
    "email-collect": { label: "E-posta", color: "text-brand-400", bg: "bg-brand-500/15", border: "border-brand-500/25", icon: <IconMail className="h-3 w-3" /> },
    "exclusive-content": { label: "Özel İçerik", color: "text-amber-400", bg: "bg-amber-500/15", border: "border-amber-500/25", icon: <IconLock className="h-3 w-3" /> },
  };

  const badge = TYPE_BADGES[link.type || "link"] || TYPE_BADGES.link;

  // Subtitle per type
  let subtitle: string | null = null;
  if (link.type === "link") {
    subtitle = link.url || null;
  } else if (link.type === "youtube") {
    subtitle = link.url || null;
  } else if (link.type === "music-link") {
    const musicMeta = link.metadata as { artist?: string; platformUrls?: Record<string, string> } | null;
    const platformCount = musicMeta?.platformUrls ? Object.keys(musicMeta.platformUrls).length : 0;
    subtitle = [musicMeta?.artist, platformCount > 0 ? `${platformCount} platform` : null].filter(Boolean).join(" · ") || null;
  } else if (link.type === "event") {
    const eventMeta = link.metadata as { eventDate?: string; location?: string } | null;
    const eventDate = eventMeta?.eventDate ? new Date(eventMeta.eventDate) : null;
    subtitle = [eventDate ? eventDate.toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }) : null, eventMeta?.location].filter(Boolean).join(" · ") || null;
  } else if (link.type === "map") {
    const mapMeta = link.metadata as { address?: string } | null;
    subtitle = mapMeta?.address || null;
  } else if (link.type === "contact-form") {
    const formMeta = link.metadata as { description?: string } | null;
    subtitle = formMeta?.description || null;
  } else if (link.type === "exclusive-content") {
    const ecMeta = link.metadata as { description?: string } | null;
    subtitle = ecMeta?.description || "E-posta ile kilit";
  }

  // Whether this type supports layout selector (only regular links)
  const supportsLayout = link.type === "link";
  // Whether this type has an external URL
  const hasUrl = !!link.url && link.type !== "header" && link.type !== "email-collect";

  // ─── Unified inline editor card ───
  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={cn(
          "rounded-2xl border overflow-hidden",
          isDragging && "shadow-lg ring-2 ring-brand-500/40"
        )}
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--card-border)",
        }}
      >
        {/* Row 1: Drag handle + Title/Subtitle + Type badge + Active toggle */}
        <div className="flex items-center gap-3 px-4 py-3">
          <div
            className="cursor-grab active:cursor-grabbing touch-none flex-shrink-0"
            style={{ color: "var(--card-muted)" }}
            {...attributes}
            {...listeners}
          >
            <IconGripVertical className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: "var(--card-text)" }}>
              {link.title || "Başlıksız"}
            </p>
            {subtitle && (
              <p className="text-xs truncate mt-0.5" style={{ color: "var(--card-muted)" }}>
                {subtitle}
              </p>
            )}
          </div>
          {/* Type badge */}
          <span className={cn("flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold flex-shrink-0 border", badge.bg, badge.color, badge.border)}>
            {badge.icon}
            {badge.label}
          </span>
          {/* Active toggle switch */}
          {onToggleActive && (
            <button
              onClick={() => onToggleActive(link)}
              className={cn(
                "relative flex-shrink-0 w-10 h-[22px] rounded-full transition-colors",
                link.isActive === false ? "bg-zinc-600" : "bg-emerald-500"
              )}
              aria-label={link.isActive === false ? "Aktif Yap" : "Pasif Yap"}
            >
              <span className={cn(
                "absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform",
                link.isActive === false ? "left-[2px]" : "left-[20px]"
              )} />
            </button>
          )}
        </div>

        {/* Row 2: Action toolbar */}
        <div className="flex items-center px-4 py-2" style={{ borderTop: "1px solid var(--card-border)" }}>
          {/* Left: content actions */}
          <div className="flex items-center gap-1">
            {supportsLayout && onLayoutChange && (
              <button
                onClick={() => setLayoutOpen((v) => !v)}
                className={cn(
                  "p-1.5 rounded-lg transition-colors",
                  layoutOpen ? "bg-brand-500/15 text-brand-400" : "hover:bg-white/5"
                )}
                style={layoutOpen ? undefined : { color: "var(--card-muted)" }}
                title="Görünüm Değiştir"
              >
                <IconLayoutGrid className="h-5 w-5" />
              </button>
            )}
            <button
              onClick={() => onEdit(link)}
              className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
              style={{ color: "var(--card-muted)" }}
              title="Düzenle"
            >
              <IconPencil className="h-5 w-5" />
            </button>
          </div>

          {/* Right: management actions */}
          <div className="flex items-center gap-1 ml-auto">
            {onToggleActive && (
              <button
                onClick={() => onToggleActive(link)}
                className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
                style={{ color: link.isActive === false ? "var(--card-muted)" : "var(--card-text)" }}
                title={link.isActive === false ? "Göster" : "Gizle"}
              >
                {link.isActive === false ? <IconEyeOff className="h-5 w-5" /> : <IconEye className="h-5 w-5" />}
              </button>
            )}
            {clickCount > 0 && (
              <span className="flex items-center gap-1 px-1.5 text-[11px] tabular-nums" style={{ color: "var(--card-muted)" }}>
                <IconChartBar className="h-3.5 w-3.5" />
                {clickCount.toLocaleString("tr-TR")}
              </span>
            )}
            {hasUrl && (
              <button
                onClick={() => window.open(link.url, "_blank", "noopener,noreferrer")}
                className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
                style={{ color: "var(--card-muted)" }}
                title="Linki Aç"
              >
                <IconExternalLink className="h-5 w-5" />
              </button>
            )}
            <button
              onClick={onRemove}
              className="p-1.5 rounded-lg transition-colors hover:bg-white/5 hover:text-red-400"
              style={{ color: "var(--card-muted)" }}
              title="Sil"
            >
              <IconTrash className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Row 3: Collapsible layout selector (only for regular links) */}
        {supportsLayout && onLayoutChange && (
          <div
            className="overflow-hidden transition-all duration-200 ease-in-out"
            style={{
              maxHeight: layoutOpen ? "48px" : "0px",
              opacity: layoutOpen ? 1 : 0,
              borderTop: layoutOpen ? "1px solid var(--card-border)" : "0px solid var(--card-border)",
            }}
          >
            <div className="px-4 py-2">
              <LayoutSelector current={layout} onChange={(l) => { onLayoutChange(link.id, l); }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
