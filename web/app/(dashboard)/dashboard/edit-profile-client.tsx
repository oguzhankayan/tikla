"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconPlus,
  IconCamera,
  IconToggleLeft,
  IconToggleRight,
  IconMusic,
  IconTypography,
  IconPalette,
  IconVideo,
  IconCalendar,
  IconMapPin,
  IconBolt,
  IconLink,
  IconX,
  IconDeviceDesktop,
  IconMail,
  IconCheck,
  IconPencil,
  IconLoader2,
  IconWand,
  IconTrash,
  IconMovie,
  IconFolderOpen,
  IconCopy,
  IconExternalLink,
  IconPhoto as ImageIcon,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { AddNewDialog, type ContentAction } from "@/components/dashboard/add-new-dialog";
import { AddLinkDialog } from "@/components/dashboard/add-link-dialog";
import { CustomizeProfileDialog } from "@/components/dashboard/customize-profile-dialog";
import { AddHeaderDialog } from "@/components/dashboard/add-header-dialog";
import { AddPhoneDialog } from "@/components/dashboard/add-phone-dialog";
import { AddWhatsAppDialog } from "@/components/dashboard/add-whatsapp-dialog";
import { ManagePlatformsDialog } from "@/components/dashboard/manage-platforms-dialog";
import { ProUpgradeDialog } from "@/components/dashboard/pro-upgrade-dialog";
import { AddEventDialog } from "@/components/dashboard/add-event-dialog";
import { AddContactFormDialog } from "@/components/dashboard/add-contact-form-dialog";
import { AddEmailCollectDialog } from "@/components/dashboard/add-email-collect-dialog";
import { AddMusicLinkDialog } from "@/components/dashboard/add-music-link-dialog";
import { AddMapDialog } from "@/components/dashboard/add-map-dialog";
import { AddShopProductDialog } from "@/components/dashboard/add-shop-product-dialog";
import { AddYouTubeDialog } from "@/components/dashboard/add-youtube-dialog";
import { AddExclusiveContentDialog } from "@/components/dashboard/add-exclusive-content-dialog";
import { SortableSection, SortableLinkCard, type ContentSection } from "@/components/dashboard/sortable-link-card";
import { SocialIcons } from "@/components/profile/social-icons";
import { LivePreview } from "@/components/dashboard/live-preview";
import { getPlatformById } from "@/lib/platforms";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import type { Profile, Link as LinkType } from "@/lib/db/schema";

import { authFetch } from "@/lib/utils/auth-fetch";
import { getGoogleFontUrl } from "@/lib/fonts";

// ─── Types ───

interface User {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  plan: string;
  dismissedHints?: Record<string, boolean>;
}

interface EditProfileClientProps {
  user: User;
  profile: Profile | null;
  links: LinkType[];
  allLinks: LinkType[];
  pageId?: string;
  pageSlug?: string;
  pageTitle?: string;
}

// ─── Sidebar items ───


// ─── Main Component ───

export function EditProfileClient({
  user,
  profile,
  links,
  pageId,
  pageSlug,
  pageTitle,
}: EditProfileClientProps) {
  const { toast } = useToast();
  const defaultOrder = ["deeplink", "featured-links"];
  const savedOrder = ((profile?.sectionOrder as string[] | null) ?? defaultOrder).filter((id) => id !== "email-contact" && id !== "bio");

  const sectionDefs: Record<string, Omit<ContentSection, "id">> = {
    deeplink: {
      label: "Akıllı Yönlendirme",
      enabled: profile?.deeplinkBannerEnabled ?? false,
      description: "Uygulama içi tarayıcıdan gerçek tarayıcıya yönlendirir",
      isPro: true,
    },
    "featured-links": {
      label: "Öne Çıkan Bağlantılar",
      enabled: true,
    },
  };

  // Build dynamic sections from special link types (contact-form, event, map)
  const specialLinkTypes = ["contact-form", "event", "map"];
  const specialLinks = links.filter((l) => specialLinkTypes.includes(l.type ?? ""));
  const specialSectionDefs: Record<string, Omit<ContentSection, "id">> = {};
  for (const sl of specialLinks) {
    const sid = `link-${sl.id}`;
    specialSectionDefs[sid] = { label: sl.title, enabled: true };
    // Add to savedOrder if not present
    if (!savedOrder.includes(sid)) {
      savedOrder.push(sid);
    }
  }

  const allSectionDefs = { ...sectionDefs, ...specialSectionDefs };

  const initSections = savedOrder.map((id) => ({
    id,
    ...(allSectionDefs[id] || { label: id, enabled: false }),
  }));

  const [sections, setSections] = useState<ContentSection[]>(initSections);
  const [addLinkOpen, setAddLinkOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const designBtnRef = useRef<HTMLButtonElement>(null);
  const designFabRef = useRef<HTMLButtonElement>(null);
  const hintKey = `design_btn_${pageId ?? "main"}`;
  const localDismissKey = `tikla_hint_${hintKey}`;
  const alreadyDismissed =
    !!(user.dismissedHints as Record<string, boolean> | undefined)?.[hintKey] ||
    (typeof window !== "undefined" && localStorage.getItem(localDismissKey) === "1");
  const [showDesignHint, setShowDesignHint] = useState(false);

  useEffect(() => {
    if (alreadyDismissed) return;
    // Double-check localStorage in case SSR missed it
    if (typeof window !== "undefined" && localStorage.getItem(localDismissKey) === "1") return;
    const timer = setTimeout(() => setShowDesignHint(true), 800);
    return () => clearTimeout(timer);
  }, [alreadyDismissed, localDismissKey]);

  const dismissDesignHint = () => {
    setShowDesignHint(false);
    // Persist to localStorage immediately (instant, reliable)
    try { localStorage.setItem(localDismissKey, "1"); } catch {}
    // Also persist to DB (may fail silently on network issues)
    authFetch("/api/hints/dismiss", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hint: hintKey }),
    }).catch(() => {});
  };
  const [addHeaderOpen, setAddHeaderOpen] = useState(false);
  const [platformsOpen, setPlatformsOpen] = useState(false);
  const [proUpgradeOpen, setProUpgradeOpen] = useState(false);
  const [addEventOpen, setAddEventOpen] = useState(false);
  const [addContactFormOpen, setAddContactFormOpen] = useState(false);
  const [addEmailCollectOpen, setAddEmailCollectOpen] = useState(false);
  const [addMusicLinkOpen, setAddMusicLinkOpen] = useState(false);
  const [addMapOpen, setAddMapOpen] = useState(false);
  const [addShopProductOpen, setAddShopProductOpen] = useState(false);
  const [addYouTubeOpen, setAddYouTubeOpen] = useState(false);
  const [addExclusiveContentOpen, setAddExclusiveContentOpen] = useState(false);
  const [addPhoneOpen, setAddPhoneOpen] = useState(false);
  const [addWhatsAppOpen, setAddWhatsAppOpen] = useState(false);
  const [addNewOpen, setAddNewOpen] = useState(false);
  const [prefillUrl, setPrefillUrl] = useState("");
  const [editingLink, setEditingLink] = useState<LinkType | null>(null);
  const [editLinkTitle, setEditLinkTitle] = useState("");
  const [editLinkUrl, setEditLinkUrl] = useState("");
  const [editLinkSaving, setEditLinkSaving] = useState(false);
  const [editLinkThumbnail, setEditLinkThumbnail] = useState<string | null>(null);
  const [editThumbUploading, setEditThumbUploading] = useState(false);
  const [editThumbFetching, setEditThumbFetching] = useState(false);
  const editThumbInputRef = useRef<HTMLInputElement>(null);
  const pendingDeletesRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const [localLinks, setLocalLinks] = useState<LinkType[]>(links);
  const [localProfile, setLocalProfile] = useState<Profile | null>(profile);

  // Sync local state when props change (e.g. client-side navigation)
  useEffect(() => { setLocalProfile(profile); }, [profile]);
  useEffect(() => { setLocalLinks(links); }, [links]);

  // Video profile
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(profile?.profileVideoUrl ?? null);
  const [videoUploading, setVideoUploading] = useState(false);
  const [showVideoUploadSheet, setShowVideoUploadSheet] = useState(false);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const videoCaptureRef = useRef<HTMLInputElement>(null);

  // Social icons / platforms
  const [localSocialIcons, setLocalSocialIcons] = useState<{ platform: string; url: string }[]>(
    (profile?.socialIcons as { platform: string; url: string }[]) ?? []
  );

  // Featured links tab (links vs shop)
  const hasShopProducts = localLinks.some((l) => l.type === "shop-product");
  const [featuredTab, setFeaturedTab] = useState<"links" | "shop">("links");

  // Bio editing
  const [localBio, setLocalBio] = useState(user.bio ?? "");
  const [bioSaving, setBioSaving] = useState(false);

  // Avatar
  const [localAvatar, setLocalAvatar] = useState(user.avatarUrl);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Page display name
  const [localDisplayName, setLocalDisplayName] = useState(user.displayName || pageTitle || "");
  const [displayNameSaving, setDisplayNameSaving] = useState(false);
  const [editingDisplayName, setEditingDisplayName] = useState(false);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Save status indicator
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markSaving = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveStatus("saving");
  }, []);

  const markSaved = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveStatus("saved");
    saveTimerRef.current = setTimeout(() => setSaveStatus("idle"), 2500);
  }, []);

  useEffect(() => {
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, []);

  // ─── Handlers ───

  const toggleSection = async (id: string) => {
    const section = sections.find((s) => s.id === id);
    if (!section) return;
    const newEnabled = !section.enabled;
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: newEnabled } : s)));
    const fieldMap: Record<string, string> = {
      deeplink: "deeplinkBannerEnabled",
    };
    const field = fieldMap[id];
    if (field) {
      markSaving();
      if (pageId) {
        await authFetch(`/api/pages/${pageId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [field]: newEnabled }),
        });
      } else {
        await authFetch("/api/appearance", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [field]: newEnabled }),
        });
      }
      markSaved();
    }
  };

  const handleSaveBio = async () => {
    setBioSaving(true);
    markSaving();
    try {
      if (pageId) {
        await authFetch(`/api/pages/${pageId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bio: localBio }),
        });
      } else {
        await authFetch("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bio: localBio }),
        });
      }
      markSaved();
    } finally {
      setBioSaving(false);
    }
  };

  const handleSaveDisplayName = async () => {
    if (!localDisplayName.trim()) return;
    setDisplayNameSaving(true);
    markSaving();
    try {
      if (pageId) {
        await authFetch(`/api/pages/${pageId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayName: localDisplayName.trim(), title: localDisplayName.trim() }),
        });
      } else {
        await authFetch("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayName: localDisplayName.trim() }),
        });
      }
      markSaved();
    } finally {
      setDisplayNameSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side validation before upload
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast("Geçersiz dosya formatı. JPG, PNG, WebP veya GIF kullanın.", "error");
      e.target.value = "";
      return;
    }
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      toast(`Dosya çok büyük (${sizeMB}MB). Maksimum 5MB yüklenebilir.`, "error");
      e.target.value = "";
      return;
    }

    // Read file into FormData immediately before any state changes
    const formData = new FormData();
    formData.append("file", file);
    if (pageId) {
      formData.append("type", "page-avatar");
    }
    // Immediate local preview for responsive feedback
    const previewUrl = URL.createObjectURL(file);
    setLocalAvatar(previewUrl);
    e.target.value = "";
    setAvatarUploading(true);
    markSaving();
    try {
      const res = await authFetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        URL.revokeObjectURL(previewUrl);
        setLocalAvatar(data.url);
        // Save avatar URL to the specific page, or to user settings if no page context
        if (pageId) {
          await authFetch(`/api/pages/${pageId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ avatarUrl: data.url }),
          });
        } else {
          await authFetch("/api/settings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ avatarUrl: data.url }),
          });
        }
        markSaved();
      } else {
        // Revert preview on server error
        URL.revokeObjectURL(previewUrl);
        setLocalAvatar(user.avatarUrl);
        const err = await res.json().catch(() => null);
        toast(err?.error || "Profil fotoğrafı yüklenemedi.", "error");
      }
    } catch {
      URL.revokeObjectURL(previewUrl);
      setLocalAvatar(user.avatarUrl);
      toast("Bağlantı hatası. Profil fotoğrafı yüklenemedi.", "error");
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleLinkAdded = useCallback((newLink: LinkType) => {
    setLocalLinks((prev) => [newLink, ...prev]);
    setEditingLink(null);
    // If it's a special type, also add as a section and persist the order
    if (["contact-form", "event", "map"].includes(newLink.type ?? "")) {
      const sid = `link-${newLink.id}`;
      setSections((prev) => {
        const updated = [...prev, { id: sid, label: newLink.title, enabled: true }];
        // Save section order — global profile only (sectionOrder not on pages table)
        authFetch("/api/appearance", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sectionOrder: updated.map((s) => s.id) }),
        });
        return updated;
      });
    }
  }, []);

  const handleLinkEdited = useCallback((updatedLink: LinkType) => {
    setLocalLinks((prev) => prev.map((l) => l.id === updatedLink.id ? updatedLink : l));
    setEditingLink(null);
  }, []);

  const handleHeaderAdded = useCallback((newHeader: LinkType) => {
    setLocalLinks((prev) => [newHeader, ...prev]);
  }, []);

  const handleAddEmailCollect = async () => {
    // Check if one already exists
    if (localLinks.some((l) => l.type === "email-collect")) {
      toast("Zaten bir e-posta toplama formu var.", "info");
      return;
    }
    setEditingLink(null);
    setAddEmailCollectOpen(true);
  };

  const handleProfileSaved = useCallback((updated: Partial<Profile>) => {
    setLocalProfile((prev) => (prev ? { ...prev, ...updated } : prev));
  }, []);

  const handlePlatformsSaved = useCallback((icons: { platform: string; url: string }[]) => {
    setLocalSocialIcons(icons);
    setLocalProfile((prev) => (prev ? { ...prev, socialIcons: icons } : prev));
  }, []);

  const handleRemoveLink = (id: string) => {
    // Cancel any existing pending delete for this item
    const existing = pendingDeletesRef.current.get(id);
    if (existing) clearTimeout(existing);

    // Snapshot current state for undo
    const prevLinks = localLinks;
    const prevSections = sections;

    // Optimistically remove from UI
    setLocalLinks((prev) => prev.filter((l) => l.id !== id));
    setSections((prev) => prev.filter((s) => s.id !== `link-${id}`));

    // Schedule actual API deletion after undo window
    const timer = setTimeout(async () => {
      pendingDeletesRef.current.delete(id);
      await authFetch(`/api/links/${id}`, { method: "DELETE" });
    }, 5000);
    pendingDeletesRef.current.set(id, timer);

    // Show undo toast
    toast("Bağlantı silindi", "info", {
      label: "Geri Al",
      onClick: () => {
        const t = pendingDeletesRef.current.get(id);
        if (t) {
          clearTimeout(t);
          pendingDeletesRef.current.delete(id);
        }
        setLocalLinks(prevLinks);
        setSections(prevSections);
      },
    });
  };

  const handleToggleActive = async (link: LinkType) => {
    const newIsActive = link.isActive === false ? true : false;
    // Optimistic update
    setLocalLinks((prev) =>
      prev.map((l) => (l.id === link.id ? { ...l, isActive: newIsActive } : l))
    );
    try {
      await authFetch(`/api/links/${link.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newIsActive }),
      });
    } catch {
      // Revert on failure
      setLocalLinks((prev) =>
        prev.map((l) => (l.id === link.id ? { ...l, isActive: link.isActive } : l))
      );
    }
  };

  const handleLayoutChange = async (linkId: string, newSize: string) => {
    const prev = localLinks.find((l) => l.id === linkId);
    if (!prev) return;
    const oldMeta = prev.metadata;
    const newMeta = { ...(oldMeta as Record<string, unknown> || {}), size: newSize };
    // Optimistic update
    setLocalLinks((links) =>
      links.map((l) => (l.id === linkId ? { ...l, metadata: newMeta as typeof l.metadata } : l))
    );
    markSaving();
    try {
      await authFetch(`/api/links/${linkId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metadata: newMeta }),
      });
      markSaved();
    } catch {
      // Revert on failure
      setLocalLinks((links) =>
        links.map((l) => (l.id === linkId ? { ...l, metadata: oldMeta } : l))
      );
    }
  };

  const openEditLink = (link: LinkType) => {
    setEditingLink(link);
    // Route to type-specific dialog
    const type = link.type || "link";
    if (type === "link") { setAddLinkOpen(true); return; }
    if (type === "header") { setAddHeaderOpen(true); return; }
    if (type === "music-link") { setAddMusicLinkOpen(true); return; }
    if (type === "map") { setAddMapOpen(true); return; }
    if (type === "event") { setAddEventOpen(true); return; }
    if (type === "contact-form") { setAddContactFormOpen(true); return; }
    if (type === "email-collect") { setAddEmailCollectOpen(true); return; }
    if (type === "shop-product") { setAddShopProductOpen(true); return; }
    if (type === "youtube") { setAddYouTubeOpen(true); return; }
    if (type === "exclusive-content") { setAddExclusiveContentOpen(true); return; }
    // Fallback: generic edit dialog
    setEditLinkTitle(link.title);
    setEditLinkUrl(link.url || "");
    setEditLinkThumbnail(link.thumbnailUrl ?? null);
  };

  const handleEditThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditThumbUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "thumbnail");
      const res = await authFetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setEditLinkThumbnail(data.url);
      }
    } finally {
      setEditThumbUploading(false);
    }
  };

  const handleAutoFetchThumb = async () => {
    if (!editLinkUrl.trim()) return;
    setEditThumbFetching(true);
    try {
      const res = await authFetch("/api/links/fetch-thumbnail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: editLinkUrl.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.thumbnailUrl) setEditLinkThumbnail(data.thumbnailUrl);
      }
    } finally {
      setEditThumbFetching(false);
    }
  };

  const handleSaveEditLink = async () => {
    if (!editingLink || !editLinkTitle.trim()) return;
    setEditLinkSaving(true);
    try {
      const res = await authFetch(`/api/links/${editingLink.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editLinkTitle.trim(),
          url: editLinkUrl.trim() || "#",
          thumbnailUrl: editLinkThumbnail,
        }),
      });
      if (res.ok) {
        setLocalLinks((prev) =>
          prev.map((l) =>
            l.id === editingLink.id
              ? { ...l, title: editLinkTitle.trim(), url: editLinkUrl.trim() || "#", thumbnailUrl: editLinkThumbnail }
              : l
          )
        );
        setEditingLink(null);
      }
    } finally {
      setEditLinkSaving(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast("Video dosyası en fazla 5MB olabilir.", "error");
      return;
    }

    // Validate video duration (max 10s)
    const duration = await new Promise<number>((resolve) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => { resolve(video.duration); URL.revokeObjectURL(video.src); };
      video.onerror = () => { resolve(0); URL.revokeObjectURL(video.src); };
      video.src = URL.createObjectURL(file);
    });
    if (duration > 10) {
      toast("Video en fazla 10 saniye uzunluğunda olabilir.", "error");
      return;
    }

    setVideoUploading(true);
    markSaving();
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "video");
      const res = await authFetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setLocalVideoUrl(data.url);
        setLocalProfile((prev) => prev ? { ...prev, headerLayout: "hero", profileVideoUrl: data.url } : prev);
        if (pageId) {
          await authFetch(`/api/pages/${pageId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ profileVideoUrl: data.url, headerLayout: "hero" }),
          });
        } else {
          await authFetch("/api/appearance", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ profileVideoUrl: data.url, headerLayout: "hero" }),
          });
        }
        markSaved();
      } else {
        const err = await res.json().catch(() => ({}));
        toast(err.error || "Video yüklenemedi.", "error");
      }
    } finally {
      setVideoUploading(false);
    }
  };

  const handleRemoveVideo = async () => {
    setLocalVideoUrl(null);
    setLocalProfile((prev) => prev ? { ...prev, profileVideoUrl: null } : prev);
    markSaving();
    if (pageId) {
      await authFetch(`/api/pages/${pageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileVideoUrl: null }),
      });
    } else {
      await authFetch("/api/appearance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileVideoUrl: null }),
      });
    }
    markSaved();
  };

  const handleAction = (action: string | null) => {
    if (action === "add-link") { setEditingLink(null); setAddLinkOpen(true); }
    else if (action === "customize") setCustomizeOpen(true);
    else if (action === "add-header") { setEditingLink(null); setAddHeaderOpen(true); }
    else if (action === "platforms") setPlatformsOpen(true);
    else if (action === "video-profile") {
      if (user.plan === "pro" || user.plan === "business") {
        setShowVideoUploadSheet(true);
      } else {
        setProUpgradeOpen(true);
      }
    }
    else if (action === "add-event") setAddEventOpen(true);
    else if (action === "add-contact-form") setAddContactFormOpen(true);
    else if (action === "add-music-link") setAddMusicLinkOpen(true);
    else if (action === "add-map") setAddMapOpen(true);
    else if (action === "add-shop-product") {
      if (user.plan === "pro" || user.plan === "business") {
        setAddShopProductOpen(true);
      } else {
        setProUpgradeOpen(true);
      }
    }
    else if (action === "add-youtube") { setEditingLink(null); setAddYouTubeOpen(true); }
    else if (action === "add-exclusive-content") {
      if (user.plan === "pro" || user.plan === "business") {
        setEditingLink(null);
        setAddExclusiveContentOpen(true);
      } else {
        setProUpgradeOpen(true);
      }
    }
    else if (action === "add-phone") { setEditingLink(null); setAddPhoneOpen(true); }
    else if (action === "add-whatsapp") { setEditingLink(null); setAddWhatsAppOpen(true); }
    else if (action === "add-email-collect") {
      if (user.plan === "pro" || user.plan === "business") {
        handleAddEmailCollect();
      } else {
        setProUpgradeOpen(true);
      }
    }
  };

  // ─── Section drag end ───
  const handleSectionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    markSaving();
    setSections((prev) => {
      const oldIndex = prev.findIndex((s) => s.id === active.id);
      const newIndex = prev.findIndex((s) => s.id === over.id);
      const reordered = arrayMove(prev, oldIndex, newIndex);
      const sectionOrderPayload = { sectionOrder: reordered.map((s) => s.id) };
      const endpoint = pageId ? `/api/pages/${pageId}` : "/api/appearance";
      authFetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sectionOrderPayload),
      }).then(() => markSaved());
      return reordered;
    });
  };

  // ─── Link drag end ───
  const handleLinkDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    markSaving();
    setLocalLinks((prev) => {
      const oldIndex = prev.findIndex((l) => l.id === active.id);
      const newIndex = prev.findIndex((l) => l.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      const reordered = arrayMove(prev, oldIndex, newIndex);

      const endpoint = pageId ? `/api/pages/${pageId}/links` : "/api/links/reorder";
      const body = pageId
        ? { linkIds: reordered.map((l) => l.id) }
        : { items: reordered.map((l, i) => ({ id: l.id, position: i })) };
      authFetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then(() => markSaved());

      return reordered;
    });
  };

  const localUser = { ...user, displayName: localDisplayName || user.displayName, bio: localBio, avatarUrl: localAvatar };

  // ─── Appearance ───
  const fontFam = localProfile?.fontFamily || "Sora";
  const headerLayout = (localProfile?.headerLayout as string) || "classic";
  const isHeroLayout = headerLayout === "hero";

  // Fixed dark editor cards — actual profile colors only in LivePreview
  const cardBg = "rgba(255,255,255,0.06)";
  const cardBorder = "rgba(255,255,255,0.08)";
  const cardText = "#e4e4e7";
  const cardMuted = "#a1a1aa";
  const cardSubtle = "rgba(255,255,255,0.03)";

  // ─── Render ───
  return (
    <div className="flex flex-col h-screen">
      {/* Load the profile's chosen Google Font */}
      <link rel="stylesheet" href={getGoogleFontUrl(fontFam)} />
      <Header title="Profili Düzenle" saveStatus={saveStatus} />

      <div
        className="flex-1 overflow-y-auto bg-zinc-950"
        style={{
          "--card-bg": cardBg,
          "--card-border": cardBorder,
          "--card-text": cardText,
          "--card-muted": cardMuted,
          "--card-subtle": cardSubtle,
        } as React.CSSProperties}
      >
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-center gap-6 xl:gap-12 py-4 sm:py-6 px-3 sm:px-6 xl:px-8 max-w-[1000px] mx-auto">
          {/* Editor */}
          <div className="w-full xl:max-w-[520px] xl:shrink-0 space-y-4">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={handleVideoUpload}
                  />
                  <input
                    ref={videoCaptureRef}
                    type="file"
                    accept="video/*"
                    capture="environment"
                    className="hidden"
                    onChange={handleVideoUpload}
                  />

              {/* ─── Profile Card ─── */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
                <div className="flex items-start gap-4">
                  {/* Avatar thumbnail */}
                  <div
                    className="relative shrink-0 cursor-pointer group"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    {localVideoUrl ? (
                      <video
                        src={localVideoUrl}
                        autoPlay loop muted playsInline
                        className="w-16 h-16 rounded-xl object-cover border border-zinc-700"
                      />
                    ) : localAvatar ? (
                      <img
                        src={localAvatar}
                        alt={user.displayName || user.username}
                        className="w-16 h-16 rounded-xl object-cover border border-zinc-700"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                        <span className="text-xl font-bold text-zinc-500">{(user.displayName || user.username)?.[0]?.toUpperCase() || "?"}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 rounded-xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <IconCamera className="h-4 w-4 text-white" />
                    </div>
                    {(avatarUploading || videoUploading) && (
                      <div className="absolute inset-0 rounded-xl bg-black/60 flex items-center justify-center">
                        <IconLoader2 className="h-5 w-5 text-white animate-spin" />
                      </div>
                    )}
                  </div>

                  {/* Name + meta */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-base font-semibold text-white truncate">
                        {localDisplayName || `@${user.username}`}
                      </h2>
                      <button
                        onClick={() => setEditingDisplayName(true)}
                        className="rounded p-2 text-zinc-600 hover:text-brand-400 transition-colors shrink-0"
                        aria-label="İsmi düzenle"
                      >
                        <IconPencil className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-500">@{pageSlug ?? user.username}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => avatarInputRef.current?.click()}
                        className="text-xs font-medium text-zinc-400 hover:text-white transition-colors"
                      >
                        Fotoğrafı Değiştir
                      </button>
                      {(user.plan === "pro" || user.plan === "business") && (
                        <>
                          <span className="text-zinc-700">·</span>
                          <button
                            onClick={() => setShowVideoUploadSheet(true)}
                            className="text-xs font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
                          >
                            <IconVideo className="h-3 w-3" />
                            Video Profil
                          </button>
                        </>
                      )}
                      {localVideoUrl && (
                        <>
                          <span className="text-zinc-700">·</span>
                          <button
                            onClick={handleRemoveVideo}
                            className="text-xs font-medium text-red-400/70 hover:text-red-400 transition-colors"
                          >
                            Videoyu Kaldır
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── Bio ─── */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Bio</label>
                <textarea
                  value={localBio}
                  onChange={(e) => setLocalBio(e.target.value)}
                  placeholder="Kendini anlat — kısa, öz, sen..."
                  rows={2}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 resize-none"
                />
                {localBio !== (user.bio ?? "") && (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setLocalBio(user.bio ?? "")}
                      className="rounded-lg px-3 py-1.5 text-xs text-zinc-500 hover:text-white transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleSaveBio}
                      disabled={bioSaving}
                      className="flex items-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-50 transition-colors"
                    >
                      <IconCheck className="h-3 w-3" />
                      {bioSaving ? "Kaydediliyor..." : "Kaydet"}
                    </button>
                  </div>
                )}
              </div>

              {/* ─── Platforms ─── */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Platformlar</label>
                  <button
                    onClick={() => setPlatformsOpen(true)}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-700 transition-colors"
                  >
                    <IconDeviceDesktop className="h-3 w-3" />
                    Yönet
                  </button>
                </div>
                {localSocialIcons.length > 0 ? (
                  <SocialIcons icons={localSocialIcons} size="md" bgColor="#09090b" />
                ) : (
                  <p className="text-xs text-zinc-600">Sosyal medya hesaplarını bağla — ikonlar profilinde görünsün</p>
                )}
              </div>

              {/* ─── Links + Content ─── */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 px-1">Bağlantılar</h3>
                  <button
                    onClick={() => setAddNewOpen(true)}
                    className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 sm:py-1.5 text-xs font-semibold text-white hover:bg-brand-500 transition-colors"
                  >
                    <IconPlus className="h-3.5 w-3.5" />
                    Ekle
                  </button>
                </div>

                {/* All links — single flat sortable list */}
                <div className="space-y-2">
                  {localLinks.filter((l) => l.type !== "shop-product").length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-800 py-10 text-center">
                      <p className="text-2xl mb-2">🔗</p>
                      <p className="text-sm font-medium text-zinc-400">Burası biraz sessiz</p>
                      <p className="text-xs text-zinc-600 mt-1">İlk bağlantını ekle, profilini canlandır</p>
                    </div>
                  ) : (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleLinkDragEnd}
                    >
                      <SortableContext
                        items={localLinks.filter((l) => l.type !== "shop-product").map((l) => l.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        {localLinks.filter((l) => l.type !== "shop-product").map((link) => (
                          <SortableLinkCard
                            key={link.id}
                            link={link}
                            onRemove={() => handleRemoveLink(link.id)}
                            onEdit={openEditLink}
                            onToggleActive={handleToggleActive}
                            onLayoutChange={handleLayoutChange}
                          />
                        ))}
                      </SortableContext>
                    </DndContext>
                  )}
                </div>

                {/* Shop products — separate tab if any exist */}
                {hasShopProducts && (
                  <div className="space-y-2 mt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 px-1">Shop</h3>
                      <button
                        onClick={() => setAddShopProductOpen(true)}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-700 transition-colors"
                      >
                        <IconPlus className="h-3 w-3" />
                        Ürün
                      </button>
                    </div>
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleLinkDragEnd}
                    >
                      <SortableContext
                        items={localLinks.filter((l) => l.type === "shop-product").map((l) => l.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {localLinks.filter((l) => l.type === "shop-product").map((link) => (
                            <SortableLinkCard
                              key={link.id}
                              link={link}
                              onRemove={() => handleRemoveLink(link.id)}
                              onEdit={openEditLink}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </div>
                )}
              </div>

              {/* ─── Deeplink Setting ─── */}
              {(() => {
                const deeplinkSection = sections.find((s) => s.id === "deeplink");
                if (!deeplinkSection) return null;
                return (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
                    <div className="flex items-center gap-3">
                      <IconBolt className="h-4 w-4 text-brand-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-200 flex items-center gap-2">
                          {deeplinkSection.label}
                          <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-brand-500/20 text-brand-400">PRO</span>
                        </p>
                        <p className="text-xs text-zinc-500">{deeplinkSection.description}</p>
                      </div>
                      <button
                        onClick={() => {
                          if (user.plan === "pro" || user.plan === "business") {
                            toggleSection("deeplink");
                          } else {
                            setProUpgradeOpen(true);
                          }
                        }}
                        className="transition-colors flex-shrink-0 p-1"
                        aria-label={deeplinkSection.enabled ? "Akıllı yönlendirmeyi kapat" : "Akıllı yönlendirmeyi aç"}
                        aria-pressed={deeplinkSection.enabled}
                      >
                        {deeplinkSection.enabled ? (
                          <IconToggleRight className="h-7 w-7 text-brand-500" />
                        ) : (
                          <IconToggleLeft className="h-7 w-7 text-zinc-600" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })()}

            </div>

          {/* Live Preview — sticky alongside editor */}
          <div className="hidden xl:flex flex-col items-center gap-3 sticky top-6 xl:shrink-0">
            {/* URL + actions + design button ABOVE preview */}
            <div className="flex items-center justify-center gap-2 w-full max-w-[375px]">
              <div className="flex items-center gap-1 min-w-0 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 flex-1">
                <span className="text-xs text-zinc-500 font-mono truncate">tikla.to/{pageSlug ?? user.username}</span>
              </div>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`https://tikla.to/${pageSlug ?? user.username}`);
                    toast("Link kopyalandı", "info");
                  } catch {}
                }}
                className="rounded-lg p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 border border-zinc-800 transition-all shrink-0"
                aria-label="Linki kopyala"
              >
                <IconCopy className="h-3.5 w-3.5" />
              </button>
              <a
                href={`https://tikla.to/${pageSlug ?? user.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 border border-zinc-800 transition-all shrink-0"
                aria-label="Sayfayı görüntüle"
              >
                <IconExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                ref={designBtnRef}
                onClick={() => { dismissDesignHint(); setCustomizeOpen(true); }}
                className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-500 transition-colors shrink-0 relative z-[61]"
              >
                <IconPalette className="h-3.5 w-3.5" />
                Tasarım
              </button>
            </div>

            {/* Phone preview with 3D tilt */}
            <div
              className="-mt-2"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                e.currentTarget.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "perspective(800px) rotateY(0deg) rotateX(0deg)";
              }}
              style={{ transition: "transform 0.4s cubic-bezier(0.33, 1, 0.68, 1)", transformStyle: "preserve-3d" }}
            >
              <LivePreview user={localUser} profile={localProfile} links={localLinks.filter(l => l.isActive !== false)} />
            </div>
          </div>
        </div>
      </div>

        {/* FABs – visible only below xl (desktop has inline buttons) */}
        <div className="xl:hidden fixed bottom-20 right-6 z-40 flex flex-col items-center gap-3">
          <button
            ref={designFabRef}
            onClick={() => { dismissDesignHint(); setCustomizeOpen(true); }}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 shadow-lg hover:bg-zinc-700 hover:text-white active:scale-95 transition-all"
            aria-label="Tasarım"
          >
            <IconPalette className="h-5 w-5" />
          </button>
          <button
            onClick={() => setAddNewOpen(true)}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg shadow-brand-500/30 hover:bg-brand-600 active:scale-95 transition-all"
            aria-label="İçerik ekle"
          >
            <IconPlus className="h-6 w-6" />
          </button>
        </div>

        {/* Unified Add New dialog */}
        <AddNewDialog
          open={addNewOpen}
          onClose={() => setAddNewOpen(false)}
          onAction={(action, url) => {
            if (url) setPrefillUrl(url);
            setAddNewOpen(false);
            handleAction(action);
          }}
          onQuickLink={(url) => {
            setPrefillUrl(url);
            setAddNewOpen(false);
            setEditingLink(null);
            setAddLinkOpen(true);
          }}
          plan={(user.plan as "free" | "starter" | "pro" | "business") ?? "free"}
        />

      {/* Display name edit dialog */}
      {editingDisplayName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => !displayNameSaving && setEditingDisplayName(false)}
          />
          <div className="relative z-10 w-full max-w-md mx-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-zinc-800/60">
              <h2 className="text-lg font-semibold text-white">Sayfa Adını Düzenle</h2>
              <p className="text-xs text-zinc-500 mt-1">Profilinde görünecek ismi değiştir</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-zinc-300">İsim</label>
                <input
                  type="text"
                  value={localDisplayName}
                  onChange={(e) => setLocalDisplayName(e.target.value.replace(/@/g, ""))}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all"
                  placeholder="Sayfa adı"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") { handleSaveDisplayName(); setEditingDisplayName(false); }
                    if (e.key === "Escape") { setEditingDisplayName(false); setLocalDisplayName(user.displayName || pageTitle || ""); }
                  }}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { setEditingDisplayName(false); setLocalDisplayName(user.displayName || pageTitle || ""); }}
                  disabled={displayNameSaving}
                  className="flex-1 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={() => { handleSaveDisplayName(); setEditingDisplayName(false); }}
                  disabled={displayNameSaving || !localDisplayName.trim()}
                  className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {displayNameSaving ? (
                    <>
                      <IconLoader2 className="h-4 w-4 animate-spin" />
                      Kaydediliyor...
                    </>
                  ) : (
                    "Kaydet"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AddLinkDialog open={addLinkOpen} onClose={() => { setAddLinkOpen(false); setEditingLink(null); setPrefillUrl(""); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addLinkOpen ? editingLink : null} pageId={pageId} plan={user.plan as "free" | "starter" | "pro" | "business"} prefillUrl={prefillUrl} />
      <AddPhoneDialog open={addPhoneOpen} onClose={() => { setAddPhoneOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addPhoneOpen ? editingLink : null} pageId={pageId} />
      <AddWhatsAppDialog open={addWhatsAppOpen} onClose={() => { setAddWhatsAppOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addWhatsAppOpen ? editingLink : null} pageId={pageId} />
      <CustomizeProfileDialog open={customizeOpen} onClose={() => setCustomizeOpen(false)} profile={localProfile} avatarUrl={localAvatar} onSaved={handleProfileSaved} userPlan={user.plan} pageId={pageId} />
      <AddHeaderDialog open={addHeaderOpen} onClose={() => { setAddHeaderOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleHeaderAdded} editLink={addHeaderOpen ? editingLink : null} pageId={pageId} />
      <ManagePlatformsDialog
        open={platformsOpen}
        onClose={() => setPlatformsOpen(false)}
        socialIcons={localSocialIcons}
        onSaved={handlePlatformsSaved}
        pageId={pageId}
      />
      <ProUpgradeDialog open={proUpgradeOpen} onClose={() => setProUpgradeOpen(false)} />

      {/* ─── Video Upload Action Sheet ─── */}
      <DialogShell open={showVideoUploadSheet} onClose={() => setShowVideoUploadSheet(false)} size="sm">
        <DialogHeader title="Video Profil" icon={<IconVideo className="h-4 w-4 text-brand-400" />} />
        <div className="p-2 pt-0">
          <button
            onClick={() => {
              setShowVideoUploadSheet(false);
              videoInputRef.current?.click();
            }}
            className="w-full flex items-center gap-4 rounded-xl px-4 py-4 text-left hover:bg-white/5 active:bg-white/10 transition-colors"
          >
            <IconMovie className="h-6 w-6 text-zinc-300" />
            <span className="text-base font-medium text-white">Galeriden Video Seç</span>
          </button>
          <button
            onClick={() => {
              setShowVideoUploadSheet(false);
              videoCaptureRef.current?.click();
            }}
            className="w-full flex items-center gap-4 rounded-xl px-4 py-4 text-left hover:bg-white/5 active:bg-white/10 transition-colors"
          >
            <IconVideo className="h-6 w-6 text-zinc-300" />
            <span className="text-base font-medium text-white">Video Çek</span>
          </button>
          <button
            onClick={() => {
              setShowVideoUploadSheet(false);
              videoInputRef.current?.click();
            }}
            className="w-full flex items-center gap-4 rounded-xl px-4 py-4 text-left hover:bg-white/5 active:bg-white/10 transition-colors"
          >
            <IconFolderOpen className="h-6 w-6 text-zinc-300" />
            <span className="text-base font-medium text-white">Dosyayı Seç</span>
          </button>
        </div>
        <div className="px-2 pb-2">
          <button
            onClick={() => setShowVideoUploadSheet(false)}
            className="w-full rounded-xl bg-zinc-700/50 py-3.5 text-center text-base font-semibold text-zinc-300 hover:bg-zinc-700 active:bg-zinc-600 transition-colors"
          >
            İptal
          </button>
        </div>
      </DialogShell>

      <AddEventDialog open={addEventOpen} onClose={() => { setAddEventOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addEventOpen ? editingLink : null} pageId={pageId} />
      <AddContactFormDialog open={addContactFormOpen} onClose={() => { setAddContactFormOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addContactFormOpen ? editingLink : null} pageId={pageId} />
      <AddEmailCollectDialog open={addEmailCollectOpen} onClose={() => { setAddEmailCollectOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addEmailCollectOpen ? editingLink : null} pageId={pageId} />
      <AddMusicLinkDialog open={addMusicLinkOpen} onClose={() => { setAddMusicLinkOpen(false); setEditingLink(null); setPrefillUrl(""); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addMusicLinkOpen ? editingLink : null} pageId={pageId} prefillUrl={prefillUrl} />
      <AddMapDialog open={addMapOpen} onClose={() => { setAddMapOpen(false); setEditingLink(null); setPrefillUrl(""); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addMapOpen ? editingLink : null} pageId={pageId} prefillUrl={prefillUrl} />
      <AddShopProductDialog open={addShopProductOpen} onClose={() => { setAddShopProductOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addShopProductOpen ? editingLink : null} pageId={pageId} />
      <AddYouTubeDialog open={addYouTubeOpen} onClose={() => { setAddYouTubeOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addYouTubeOpen ? editingLink : null} pageId={pageId} />
      <AddExclusiveContentDialog open={addExclusiveContentOpen} onClose={() => { setAddExclusiveContentOpen(false); setEditingLink(null); }} onAdded={editingLink ? handleLinkEdited : handleLinkAdded} editLink={addExclusiveContentOpen ? editingLink : null} pageId={pageId} />

      {/* Edit Link Dialog (fallback for unknown types) */}
      <DialogShell
        open={!!(editingLink && !addLinkOpen && !addHeaderOpen && !addMusicLinkOpen && !addMapOpen && !addEventOpen && !addContactFormOpen && !addEmailCollectOpen && !addShopProductOpen && !addYouTubeOpen && !addExclusiveContentOpen && !addPhoneOpen && !addWhatsAppOpen)}
        onClose={() => setEditingLink(null)}
        size="sm"
      >
        <DialogHeader title="Bağlantıyı Düzenle" icon={<IconLink className="h-4 w-4 text-brand-400" />} />
        {editingLink && (
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">Başlık</label>
                  <input
                    type="text"
                    value={editLinkTitle}
                    onChange={(e) => setEditLinkTitle(e.target.value)}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                {editingLink.type !== "header" && (
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">URL</label>
                    <input
                      type="url"
                      value={editLinkUrl}
                      onChange={(e) => setEditLinkUrl(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                )}

                {/* Thumbnail Section */}
                {editingLink.type !== "header" && (
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Kapak Görseli</label>
                    <input
                      ref={editThumbInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleEditThumbUpload}
                    />
                    {editLinkThumbnail ? (
                      <div className="flex items-center gap-3">
                        <img
                          src={editLinkThumbnail}
                          alt="Thumbnail"
                          className="h-16 w-16 rounded-xl object-cover border border-zinc-700"
                        />
                        <div className="flex flex-col gap-1.5">
                          <button
                            onClick={() => editThumbInputRef.current?.click()}
                            disabled={editThumbUploading}
                            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 transition-colors"
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            Değiştir
                          </button>
                          <button
                            onClick={() => setEditLinkThumbnail(null)}
                            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-rose-400 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 transition-colors"
                          >
                            <IconTrash className="h-3.5 w-3.5" />
                            Kaldır
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => editThumbInputRef.current?.click()}
                          disabled={editThumbUploading}
                          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 transition-colors disabled:opacity-50"
                        >
                          {editThumbUploading ? (
                            <IconLoader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ImageIcon className="h-3.5 w-3.5" />
                          )}
                          Yükle
                        </button>
                        <button
                          onClick={handleAutoFetchThumb}
                          disabled={editThumbFetching || !editLinkUrl.trim()}
                          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-brand-400 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 transition-colors disabled:opacity-50"
                        >
                          {editThumbFetching ? (
                            <IconLoader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <IconWand className="h-3.5 w-3.5" />
                          )}
                          Otomatik Çek
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    onClick={() => setEditingLink(null)}
                    className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleSaveEditLink}
                    disabled={editLinkSaving || !editLinkTitle.trim()}
                    className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50 transition-colors"
                  >
                    <IconCheck className="h-3.5 w-3.5" />
                    {editLinkSaving ? "Kaydediliyor..." : "Kaydet"}
                  </button>
                </div>
              </div>
        )}
      </DialogShell>

      {/* ─── Design Button Spotlight ─── */}
      <AnimatePresence>
        {showDesignHint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[60] bg-black/60"
            onClick={dismissDesignHint}
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ delay: 0.15, duration: 0.3 }}
              className="absolute"
              style={(() => {
                // Desktop: position below the "Tasarım" button
                const desktopBtn = designBtnRef.current;
                if (desktopBtn && desktopBtn.offsetParent !== null) {
                  const rect = desktopBtn.getBoundingClientRect();
                  return {
                    top: rect.bottom + 12,
                    left: Math.min(rect.left, window.innerWidth - 260),
                  };
                }
                // Mobile: position above the FAB
                const fabBtn = designFabRef.current;
                if (fabBtn) {
                  const rect = fabBtn.getBoundingClientRect();
                  return {
                    top: rect.top - 80,
                    right: window.innerWidth - rect.right,
                  };
                }
                return { top: 120, right: 16 };
              })()}
            >
              <div className="relative rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 shadow-xl max-w-[240px]">
                {/* Arrow pointing to desktop button (top) or mobile FAB (bottom) */}
                {designBtnRef.current && designBtnRef.current.offsetParent !== null ? (
                  <div className="absolute -top-1.5 left-6 h-3 w-3 rotate-45 border-l border-t border-zinc-700 bg-zinc-900" />
                ) : (
                  <div className="absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 border-r border-b border-zinc-700 bg-zinc-900" />
                )}
                <p className="text-sm text-zinc-200 leading-relaxed">
                  Sayfanın temasını buradan güncelleyebilirsin
                </p>
                <button
                  onClick={(e) => { e.stopPropagation(); dismissDesignHint(); setCustomizeOpen(true); }}
                  className="mt-2 text-xs text-brand-400 font-medium hover:underline"
                >
                  Temayı değiştir
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
