"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  IconUsers,
  IconPlus,
  IconRefresh,
  IconBuilding,
  IconMail,
  IconChartBar,
  IconCrown,
  IconShield,
  IconUserMinus,
  IconCopy,
  IconCheck,
  IconChevronRight,
  IconTrash,
  IconPencil,
  IconPointer,
  IconLink,
  IconArrowLeft,
  IconExternalLink,
  IconSparkles,
  IconTrendingUp,
} from "@tabler/icons-react";
import Link from "next/link";
import { Header } from "@/components/dashboard/header";
import { ProUpgradeDialog } from "@/components/dashboard/pro-upgrade-dialog";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { authFetch } from "@/lib/utils/auth-fetch";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/image-url";

interface AgencyMember {
  id: string;
  userId: string;
  role: "owner" | "admin" | "member";
  joinedAt: string;
  email: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

interface Agency {
  id: string;
  name: string;
  ownerId: string;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  role: "owner" | "admin" | "member";
  joinedAt: string;
  members: AgencyMember[];
  memberCount: number;
}

interface Invite {
  id: string;
  agencyId: string;
  email: string;
  role: "admin" | "member";
  token: string;
  expiresAt: string;
  createdAt: string;
}

interface PendingInvite {
  id: string;
  agencyId: string;
  role: "admin" | "member";
  expiresAt: string;
  createdAt: string;
  agencyName: string;
  agencyLogo: string | null;
}

interface BulkCampaign {
  title: string;
  url: string;
  isActive: boolean;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  createdAt: string;
  linkIds: string[];
  memberCount: number;
}

interface MemberStat {
  userId: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: string;
  linkCount: number;
  clicksInPeriod: number;
  allTimeClicks: number;
}

interface AgencyAnalytics {
  days: number;
  totalClicks: number;
  totalLinks: number;
  totalAllTimeClicks: number;
  memberCount: number;
  members: MemberStat[];
}

type View = "list" | "detail" | "analytics";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export function AgencyClient({ userPlan = "free" }: { userPlan?: string }) {
  const { toast } = useToast();
  const canAccessAgency = userPlan === "pro" || userPlan === "business";
  const isBusinessPlan = userPlan === "business";
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(!canAccessAgency ? false : true);
  const [view, setView] = useState<View>("list");
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [analytics, setAnalytics] = useState<AgencyAnalytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsDays, setAnalyticsDays] = useState(7);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [respondingInviteId, setRespondingInviteId] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<BulkCampaign[]>([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const [deletingCampaign, setDeletingCampaign] = useState<string | null>(null);
  const [editingCampaign, setEditingCampaign] = useState<BulkCampaign | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [editScheduledStart, setEditScheduledStart] = useState("");
  const [editScheduledEnd, setEditScheduledEnd] = useState("");
  const [updatingCampaign, setUpdatingCampaign] = useState(false);

  // Dialog states
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showBulkLinkDialog, setShowBulkLinkDialog] = useState(false);
  const [showEditCampaignDialog, setShowEditCampaignDialog] = useState(false);

  // Form states
  const [newAgencyName, setNewAgencyName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member">("member");
  const [creating, setCreating] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  // Bulk link form states
  const [bulkLinkTitle, setBulkLinkTitle] = useState("");
  const [bulkLinkUrl, setBulkLinkUrl] = useState("");
  const [bulkLinkSelectedMembers, setBulkLinkSelectedMembers] = useState<string[]>([]);
  const [bulkLinkAllMembers, setBulkLinkAllMembers] = useState(true);
  const [addingBulkLink, setAddingBulkLink] = useState(false);
  const [bulkLinkResult, setBulkLinkResult] = useState<string | null>(null);

  const fetchAgencies = useCallback(async () => {
    try {
      setLoading(true);
      const res = await authFetch("/api/agency");
      if (res.ok) {
        const data = await res.json();
        setAgencies(data.agencies);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPendingInvites = useCallback(async () => {
    try {
      const res = await authFetch("/api/agency/invites/pending");
      if (res.ok) {
        const data = await res.json();
        setPendingInvites(data.invites);
      }
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    if (canAccessAgency) {
      fetchAgencies();
      fetchPendingInvites();
    }
  }, [fetchAgencies, fetchPendingInvites, canAccessAgency]);

  const fetchAnalytics = useCallback(
    async (agencyId: string, days: number) => {
      try {
        setAnalyticsLoading(true);
        const res = await fetch(
          `/api/agency/${agencyId}/analytics?days=${days}`
        );
        if (res.ok) {
          const data = await res.json();
          setAnalytics(data);
        }
      } catch {
        // silently fail
      } finally {
        setAnalyticsLoading(false);
      }
    },
    []
  );

  const fetchInvites = useCallback(async (agencyId: string) => {
    try {
      const res = await authFetch(`/api/agency/${agencyId}/invite`);
      if (res.ok) {
        const data = await res.json();
        setInvites(data.invites);
      }
    } catch {
      // silently fail
    }
  }, []);

  const fetchCampaigns = useCallback(async (agencyId: string) => {
    try {
      setCampaignsLoading(true);
      const res = await authFetch(`/api/agency/${agencyId}/bulk-link`);
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaigns);
      }
    } catch {
      // silently fail
    } finally {
      setCampaignsLoading(false);
    }
  }, []);

  const handleDeleteCampaign = async (campaign: BulkCampaign) => {
    const key = `${campaign.title}|||${campaign.url}`;
    setDeletingCampaign(key);
    try {
      const res = await authFetch(`/api/agency/${selectedAgency!.id}/bulk-link`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkIds: campaign.linkIds }),
      });
      if (res.ok) {
        setCampaigns((prev) => prev.filter((c) => `${c.title}|||${c.url}` !== key));
        toast(`"${campaign.title}" tüm üyelerden silindi.`, "success");
      } else {
        const data = await res.json();
        toast(data.error || "Silinemedi.", "error");
      }
    } catch {
      toast("İşlem tamamlanamadı.", "error");
    } finally {
      setDeletingCampaign(null);
    }
  };

  const openEditCampaign = (campaign: BulkCampaign) => {
    setEditingCampaign(campaign);
    setEditTitle(campaign.title);
    setEditUrl(campaign.url);
    setEditIsActive(campaign.isActive);
    setEditScheduledStart(campaign.scheduledStart ? campaign.scheduledStart.slice(0, 16) : "");
    setEditScheduledEnd(campaign.scheduledEnd ? campaign.scheduledEnd.slice(0, 16) : "");
    setShowEditCampaignDialog(true);
  };

  const handleUpdateCampaign = async () => {
    if (!editingCampaign || !selectedAgency) return;
    setUpdatingCampaign(true);
    try {
      const res = await authFetch(`/api/agency/${selectedAgency.id}/bulk-link`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          linkIds: editingCampaign.linkIds,
          title: editTitle.trim(),
          url: editUrl.trim(),
          isActive: editIsActive,
          scheduledStart: editScheduledStart || null,
          scheduledEnd: editScheduledEnd || null,
        }),
      });
      if (res.ok) {
        toast("Kampanya güncellendi.", "success");
        setShowEditCampaignDialog(false);
        setEditingCampaign(null);
        fetchCampaigns(selectedAgency.id);
      } else {
        const data = await res.json();
        toast(data.error || "Güncellenemedi.", "error");
      }
    } catch {
      toast("İşlem tamamlanamadı.", "error");
    } finally {
      setUpdatingCampaign(false);
    }
  };

  const handleCreate = async () => {
    if (!newAgencyName.trim()) return;
    setCreating(true);
    try {
      const res = await authFetch("/api/agency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newAgencyName.trim() }),
      });
      if (res.ok) {
        setNewAgencyName("");
        setShowCreateDialog(false);
        await fetchAgencies();
      } else {
        const data = await res.json();
        toast(data.error || "İşlem tamamlanamadı", "error");
      }
    } catch {
      toast("İşlem tamamlanamadı. Tekrar deneyin.", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !selectedAgency) return;
    setInviting(true);
    try {
      const res = await authFetch(`/api/agency/${selectedAgency.id}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });
      if (res.ok) {
        setInviteEmail("");
        setShowInviteDialog(false);
        toast("Davet gönderildi!", "success");
        await fetchInvites(selectedAgency.id);
        await fetchAgencies();
      } else {
        const data = await res.json();
        toast(data.error || "İşlem tamamlanamadı", "error");
      }
    } catch {
      toast("İşlem tamamlanamadı. Tekrar deneyin.", "error");
    } finally {
      setInviting(false);
    }
  };

  const handleRespondInvite = async (inviteId: string, action: "accept" | "decline") => {
    setRespondingInviteId(inviteId);
    try {
      const res = await authFetch(`/api/agency/invites/${inviteId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        setPendingInvites((prev) => prev.filter((inv) => inv.id !== inviteId));
        if (action === "accept") {
          toast("Ajansa katıldın!", "success");
          await fetchAgencies();
        } else {
          toast("Davet reddedildi.", "info");
        }
      } else {
        const data = await res.json();
        toast(data.error || "İşlem tamamlanamadı", "error");
      }
    } catch {
      toast("İşlem tamamlanamadı. Tekrar deneyin.", "error");
    } finally {
      setRespondingInviteId(null);
    }
  };

  const handleRemoveMember = async (
    agencyId: string,
    memberId: string,
    name: string
  ) => {
    if (!confirm(`${name} adlı üyeyi ajansdan çıkarmak istediğine emin misin?`))
      return;
    try {
      const res = await fetch(
        `/api/agency/${agencyId}/members/${memberId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        await fetchAgencies();
        const updated = agencies.find((a) => a.id === agencyId);
        if (updated) {
          setSelectedAgency({
            ...updated,
            members: updated.members.filter((m) => m.id !== memberId),
          });
        }
      }
    } catch {
      toast("İşlem tamamlanamadı. Tekrar deneyin.", "error");
    }
  };

  const handleDeleteAgency = async (agencyId: string) => {
    if (!confirm("Bu ajansı silmek istediğine emin misin? Bu işlem geri alınamaz."))
      return;
    try {
      const res = await authFetch(`/api/agency/${agencyId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setView("list");
        setSelectedAgency(null);
        await fetchAgencies();
      }
    } catch {
      toast("İşlem tamamlanamadı. Tekrar deneyin.", "error");
    }
  };

  const handleBulkLink = async () => {
    if (!bulkLinkTitle.trim() || !bulkLinkUrl.trim() || !selectedAgency) return;
    setAddingBulkLink(true);
    setBulkLinkResult(null);
    try {
      const res = await authFetch(`/api/agency/${selectedAgency.id}/bulk-link`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: bulkLinkTitle.trim(),
          url: bulkLinkUrl.trim(),
          memberIds: bulkLinkAllMembers ? undefined : bulkLinkSelectedMembers,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setBulkLinkResult(data.message);
        setBulkLinkTitle("");
        setBulkLinkUrl("");
        if (selectedAgency) fetchCampaigns(selectedAgency.id);
        setTimeout(() => {
          setShowBulkLinkDialog(false);
          setBulkLinkResult(null);
        }, 2000);
      } else {
        toast(data.error || "İşlem tamamlanamadı", "error");
      }
    } catch {
      toast("İşlem tamamlanamadı. Tekrar deneyin.", "error");
    } finally {
      setAddingBulkLink(false);
    }
  };

  const handleCopyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const [deletingInviteId, setDeletingInviteId] = useState<string | null>(null);

  const handleDeleteInvite = async (inviteId: string) => {
    if (!selectedAgency) return;
    setDeletingInviteId(inviteId);
    try {
      const res = await authFetch(`/api/agency/${selectedAgency.id}/invite`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteId }),
      });
      if (res.ok) {
        setInvites((prev) => prev.filter((inv) => inv.id !== inviteId));
        toast("Davet iptal edildi.", "success");
      } else {
        const data = await res.json();
        toast(data.error || "Davet silinemedi.", "error");
      }
    } catch {
      toast("Davet silinemedi.", "error");
    } finally {
      setDeletingInviteId(null);
    }
  };

  const openAgencyDetail = (agency: Agency) => {
    setSelectedAgency(agency);
    setView("detail");
    fetchInvites(agency.id);
    fetchCampaigns(agency.id);
  };

  const openAnalytics = (agency: Agency) => {
    setSelectedAgency(agency);
    setView("analytics");
    fetchAnalytics(agency.id, analyticsDays);
  };

  const roleIcon = (role: string) => {
    if (role === "owner") return <IconCrown className="h-3.5 w-3.5 text-amber-400" />;
    if (role === "admin") return <IconShield className="h-3.5 w-3.5 text-blue-400" />;
    return <IconUsers className="h-3.5 w-3.5 text-zinc-400" />;
  };

  const roleLabel = (role: string) => {
    if (role === "owner") return "Sahip";
    if (role === "admin") return "Yönetici";
    return "Üye";
  };

  const roleBadgeClass = (role: string) => {
    if (role === "owner") return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    if (role === "admin") return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
  };

  // ─── List View ───
  const renderList = () => (
    <motion.div variants={container} initial="hidden" animate="show">
      <motion.div variants={item} className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Ajansların</h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            Ekibini yönet ve birleşik istatistikleri görüntüle
          </p>
        </div>
        <Button onClick={() => isBusinessPlan ? setShowCreateDialog(true) : setShowUpgradeDialog(true)} size="sm">
          <IconPlus className="h-4 w-4 mr-1.5" />
          Yeni Ajans
        </Button>
      </motion.div>

      {!isBusinessPlan && (
        <motion.div variants={item} className="mb-6">
          <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
            <IconBuilding className="h-4 w-4 text-zinc-400 shrink-0" />
            <p className="text-sm text-zinc-400">
              Ajans davetlerini kabul edebilir ve ajansa katılabilirsin. Ajans oluşturmak için{" "}
              <button onClick={() => setShowUpgradeDialog(true)} className="text-brand-400 font-medium hover:underline">
                İşletme planına yükselt
              </button>.
            </p>
          </div>
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <motion.div variants={item}>
          <div className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6">
            <h2 className="text-base font-semibold text-white mb-5">
              Ajans Üyeliklerin
            </h2>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-zinc-800/50 border border-white/[0.04] p-4 animate-pulse"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-zinc-700" />
                      <div className="flex-1">
                        <div className="h-4 w-36 bg-zinc-700 rounded mb-2" />
                        <div className="h-3 w-24 bg-zinc-700/60 rounded" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : agencies.length === 0 ? (
              <div className="rounded-xl bg-zinc-800/30 border border-white/[0.04] p-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/80 border border-white/[0.04] mx-auto mb-4">
                  <IconBuilding className="h-6 w-6 text-zinc-600" />
                </div>
                <h3 className="text-sm font-semibold text-zinc-300 mb-1">
                  Henüz bir ajansa katılmadın
                </h3>
                <p className="text-xs text-zinc-500 mb-5 max-w-xs mx-auto">
                  Yeni bir ajans oluştur veya bekleyen davetlerini kontrol et.
                </p>
                <Button
                  size="sm"
                  onClick={() => setShowCreateDialog(true)}
                >
                  <IconPlus className="h-4 w-4 mr-1" />
                  Oluştur
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {agencies.map((agency) => (
                  <motion.div
                    key={agency.id}
                    whileHover={{ scale: 1.005 }}
                    className="rounded-xl bg-zinc-800/30 border border-white/[0.04] p-4 cursor-pointer hover:border-white/[0.08] hover:bg-zinc-800/50 transition-all"
                    onClick={() => openAgencyDetail(agency)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 border border-brand-500/10">
                          <IconBuilding className="h-5 w-5 text-brand-400" />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-white">
                            {agency.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={cn(
                              "inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium",
                              roleBadgeClass(agency.role)
                            )}>
                              {roleIcon(agency.role)}
                              {roleLabel(agency.role)}
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              {agency.memberCount} üye
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openAnalytics(agency);
                          }}
                          className="rounded-lg p-2 text-zinc-500 hover:bg-white/[0.04] hover:text-white transition-colors"
                          title="Analitik"
                        >
                          <IconChartBar className="h-4 w-4" />
                        </button>
                        <IconChevronRight className="h-4 w-4 text-zinc-600" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Sidebar: Pending Invites + Quick Actions */}
        <div className="space-y-5">
          {/* Pending Invites */}
          <motion.div variants={item} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Bekleyen Davetler</h3>
              {pendingInvites.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500/10 border border-brand-500/20 px-1.5 text-[10px] font-bold text-brand-400">
                  {pendingInvites.length}
                </span>
              )}
            </div>
            {pendingInvites.length === 0 ? (
              <div className="rounded-xl bg-zinc-800/30 border border-white/[0.04] p-6 text-center">
                <IconMail className="h-6 w-6 text-zinc-600 mx-auto mb-2" />
                <p className="text-xs text-zinc-500">Bekleyen davet yok</p>
              </div>
            ) : (
              <div className="space-y-2">
                {pendingInvites.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl bg-zinc-800/30 border border-white/[0.04] p-3.5"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 border border-brand-500/10 shrink-0">
                        <IconBuilding className="h-4 w-4 text-brand-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{inv.agencyName}</p>
                        <span className={cn(
                          "inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium mt-0.5",
                          roleBadgeClass(inv.role)
                        )}>
                          {roleLabel(inv.role)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleRespondInvite(inv.id, "accept")}
                        isLoading={respondingInviteId === inv.id}
                        disabled={respondingInviteId !== null}
                      >
                        <IconCheck className="h-3.5 w-3.5 mr-1" />
                        Kabul Et
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                        onClick={() => handleRespondInvite(inv.id, "decline")}
                        disabled={respondingInviteId !== null}
                      >
                        Reddet
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={item} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6 h-fit">
            <h3 className="text-sm font-semibold text-white mb-4">
              Hızlı İşlemler
            </h3>
            <div className="space-y-1">
              {[
                { icon: <IconPlus className="h-4.5 w-4.5 text-zinc-300" />, title: "Yeni Ajans Oluştur", desc: isBusinessPlan ? "Ekibin için bir ajans kur" : "İşletme planı gerektirir", onClick: () => isBusinessPlan ? setShowCreateDialog(true) : setShowUpgradeDialog(true) },
                { icon: <IconRefresh className="h-4.5 w-4.5 text-zinc-300" />, title: "Verileri Yenile", desc: "Ajans bilgilerini güncelle", onClick: () => { fetchAgencies(); fetchPendingInvites(); } },
              ].map((action) => (
                <button
                  key={action.title}
                  onClick={action.onClick}
                  className="w-full flex items-center gap-3 rounded-xl p-3 text-left hover:bg-white/[0.04] transition-colors"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.04] shrink-0">
                    {action.icon}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{action.title}</p>
                    <p className="text-[11px] text-zinc-500">{action.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );

  // ─── Detail View ───
  const renderDetail = () => {
    if (!selectedAgency) return null;
    const isOwnerOrAdmin =
      selectedAgency.role === "owner" || selectedAgency.role === "admin";

    return (
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="flex items-center gap-3 mb-8">
          <button
            onClick={() => setView("list")}
            className="rounded-xl p-2 text-zinc-400 hover:bg-white/[0.04] hover:text-white transition-colors"
          >
            <IconArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-3 flex-1">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 border border-brand-500/10">
              <IconBuilding className="h-5 w-5 text-brand-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                {selectedAgency.name}
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={cn(
                  "inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium",
                  roleBadgeClass(selectedAgency.role)
                )}>
                  {roleIcon(selectedAgency.role)}
                  {roleLabel(selectedAgency.role)}
                </span>
                <span className="text-xs text-zinc-500">
                  {selectedAgency.memberCount} üye
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => openAnalytics(selectedAgency)}
            >
              <IconChartBar className="h-4 w-4 mr-1.5" />
              Analitik
            </Button>
            {isOwnerOrAdmin && (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setBulkLinkAllMembers(true);
                    setBulkLinkSelectedMembers([]);
                    setBulkLinkResult(null);
                    setShowBulkLinkDialog(true);
                  }}
                >
                  <IconExternalLink className="h-4 w-4 mr-1.5" />
                  Toplu Link
                </Button>
                <Button
                  size="sm"
                  onClick={() => setShowInviteDialog(true)}
                >
                  <IconPlus className="h-4 w-4 mr-1.5" />
                  Davet Et
                </Button>
              </>
            )}
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Members */}
          <motion.div variants={item} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-white">Üyeler</h2>
              <span className="text-xs text-zinc-500">{selectedAgency.members.length} üye</span>
            </div>
            <div className="space-y-2">
              {selectedAgency.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between rounded-xl bg-zinc-800/30 border border-white/[0.04] p-3.5 hover:bg-zinc-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-700 text-sm font-medium text-white overflow-hidden">
                      {member.avatarUrl ? (
                        <img
                          src={getImageUrl(member.avatarUrl, 64)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        (member.displayName || member.username)
                          .charAt(0)
                          .toUpperCase()
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {member.displayName || member.username}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={cn(
                          "inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium",
                          roleBadgeClass(member.role)
                        )}>
                          {roleIcon(member.role)}
                          {roleLabel(member.role)}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          @{member.username}
                        </span>
                      </div>
                    </div>
                  </div>
                  {isOwnerOrAdmin && member.role !== "owner" && (
                    <button
                      onClick={() =>
                        handleRemoveMember(
                          selectedAgency.id,
                          member.id,
                          member.displayName || member.username
                        )
                      }
                      className="rounded-lg p-2 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                      title="Üyeyi Çıkar"
                    >
                      <IconUserMinus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Sidebar: Campaigns + Invites + Actions */}
          <div className="space-y-5">
            {/* Bulk Link Campaigns */}
            {isOwnerOrAdmin && (
              <motion.div variants={item} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white">Toplu Linkler</h3>
                  {campaigns.length > 0 && (
                    <span className="text-[11px] text-zinc-500">{campaigns.length} kampanya</span>
                  )}
                </div>
                {campaignsLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="rounded-xl bg-zinc-800/50 border border-white/[0.04] p-3.5 animate-pulse">
                        <div className="h-4 w-32 bg-zinc-700 rounded mb-2" />
                        <div className="h-3 w-48 bg-zinc-700/60 rounded" />
                      </div>
                    ))}
                  </div>
                ) : campaigns.length === 0 ? (
                  <div className="rounded-xl bg-zinc-800/30 border border-white/[0.04] p-6 text-center">
                    <IconLink className="h-6 w-6 text-zinc-600 mx-auto mb-2" />
                    <p className="text-xs text-zinc-500">Henüz toplu link eklenmemiş</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {campaigns.map((campaign) => {
                      const key = `${campaign.title}|||${campaign.url}`;
                      return (
                        <div
                          key={key}
                          className="rounded-xl bg-zinc-800/30 border border-white/[0.04] p-3.5"
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">{campaign.title}</p>
                              <p className="text-[11px] text-zinc-500 truncate">{campaign.url}</p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => openEditCampaign(campaign)}
                                className="rounded-lg p-1.5 text-zinc-500 hover:bg-brand-500/10 hover:text-brand-400 transition-colors"
                                title="Düzenle"
                              >
                                <IconPencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCampaign(campaign)}
                                disabled={deletingCampaign === key}
                                className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors disabled:opacity-40"
                                title="Tüm üyelerden sil"
                              >
                                <IconTrash className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] text-zinc-500">
                              {campaign.memberCount} üye
                            </span>
                            <span className="text-[10px] text-zinc-600">•</span>
                            <span className="text-[10px] text-zinc-500">
                              {new Date(campaign.createdAt).toLocaleDateString("tr-TR")}
                            </span>
                            {!campaign.isActive && (
                              <>
                                <span className="text-[10px] text-zinc-600">•</span>
                                <span className="text-[10px] text-amber-400/80">Pasif</span>
                              </>
                            )}
                            {(campaign.scheduledStart || campaign.scheduledEnd) && (
                              <>
                                <span className="text-[10px] text-zinc-600">•</span>
                                <span className="text-[10px] text-brand-400/80">Zamanlanmış</span>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* Pending Invites */}
            {isOwnerOrAdmin && (
              <motion.div variants={item} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white">Bekleyen Davetler</h3>
                  {invites.length > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500/10 border border-brand-500/20 px-1.5 text-[10px] font-bold text-brand-400">
                      {invites.length}
                    </span>
                  )}
                </div>
                {invites.length === 0 ? (
                  <div className="rounded-xl bg-zinc-800/30 border border-white/[0.04] p-6 text-center">
                    <IconMail className="h-6 w-6 text-zinc-600 mx-auto mb-2" />
                    <p className="text-xs text-zinc-500">Bekleyen davet yok</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {invites.map((inv) => (
                      <div
                        key={inv.id}
                        className="rounded-xl bg-zinc-800/30 border border-white/[0.04] p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-white">{inv.email}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className={cn(
                                "inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium",
                                roleBadgeClass(inv.role)
                              )}>
                                {roleLabel(inv.role)}
                              </span>
                              <span className="text-[10px] text-zinc-600">
                                {new Date(inv.expiresAt).toLocaleDateString("tr-TR")}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleCopyToken(inv.token)}
                              className="rounded-lg p-2 text-zinc-400 hover:bg-white/[0.04] hover:text-white transition-colors"
                              title="Token Kopyala"
                            >
                              {copiedToken === inv.token ? (
                                <IconCheck className="h-4 w-4 text-green-400" />
                              ) : (
                                <IconCopy className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteInvite(inv.id)}
                              disabled={deletingInviteId === inv.id}
                              className="rounded-lg p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors disabled:opacity-50"
                              title="Daveti İptal Et"
                            >
                              <IconTrash className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Danger Zone */}
            {selectedAgency.role === "owner" && (
              <motion.div variants={item} className="rounded-2xl border border-rose-500/20 bg-zinc-900/80 p-6">
                <h3 className="text-sm font-semibold text-white mb-2">
                  Tehlikeli Bölge
                </h3>
                <p className="text-xs text-zinc-500 mb-4">
                  Ajansı silmek tüm üyelikleri ve verileri kaldırır.
                </p>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteAgency(selectedAgency.id)}
                >
                  <IconTrash className="h-4 w-4 mr-1.5" />
                  Ajansı Sil
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  // ─── Analytics View ───
  const renderAnalytics = () => {
    if (!selectedAgency) return null;

    return (
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="flex items-center gap-3 mb-8">
          <button
            onClick={() => setView("detail")}
            className="rounded-xl p-2 text-zinc-400 hover:bg-white/[0.04] hover:text-white transition-colors"
          >
            <IconArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-3 flex-1">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/10 border border-emerald-500/10">
              <IconChartBar className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                {selectedAgency.name}
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Tüm üyelerin birleşik istatistikleri
              </p>
            </div>
          </div>
          <div className="flex items-center gap-0.5 rounded-xl bg-zinc-800/80 border border-white/[0.06] p-1">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => {
                  setAnalyticsDays(d);
                  fetchAnalytics(selectedAgency.id, d);
                }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  analyticsDays === d
                    ? "bg-white/[0.08] text-white"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                {d} gün
              </button>
            ))}
          </div>
        </motion.div>

        {analyticsLoading ? (
          <div className="grid gap-4 sm:grid-cols-3 mb-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6 animate-pulse"
              >
                <div className="h-4 w-20 bg-zinc-700 rounded mb-3" />
                <div className="h-8 w-16 bg-zinc-700/60 rounded" />
              </div>
            ))}
          </div>
        ) : analytics ? (
          <>
            {/* Summary Cards */}
            <motion.div variants={item} className="grid gap-4 sm:grid-cols-3 mb-6">
              {[
                { icon: <IconPointer className="h-5 w-5" />, label: "Tıklamalar", value: analytics.totalClicks.toLocaleString("tr-TR"), sub: `Son ${analytics.days} gün`, color: "text-brand-400", bgColor: "bg-brand-500/10" },
                { icon: <IconLink className="h-5 w-5" />, label: "Toplam Link", value: analytics.totalLinks.toLocaleString("tr-TR"), sub: "Tüm üyeler", color: "text-blue-400", bgColor: "bg-blue-500/10" },
                { icon: <IconUsers className="h-5 w-5" />, label: "Üye Sayısı", value: String(analytics.memberCount), sub: "Aktif üyeler", color: "text-amber-400", bgColor: "bg-amber-500/10" },
              ].map((card) => (
                <div key={card.label} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-5 hover:border-white/[0.1] transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{card.label}</span>
                    <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", card.bgColor)}>
                      <span className={card.color}>{card.icon}</span>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-white">{card.value}</p>
                  <p className="text-[11px] text-zinc-500 mt-1">{card.sub}</p>
                </div>
              ))}
            </motion.div>

            {/* Per-member stats */}
            <motion.div variants={item} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10">
                    <IconTrendingUp className="h-4.5 w-4.5 text-emerald-400" />
                  </div>
                  <h2 className="text-base font-semibold text-white">Üye Bazında İstatistikler</h2>
                </div>
                <span className="text-xs text-zinc-500">{analytics.members.length} üye</span>
              </div>

              {/* Table Header */}
              <div className="hidden sm:grid grid-cols-[1fr_100px_80px_100px] gap-4 px-4 pb-3 text-[10px] font-medium text-zinc-500 uppercase tracking-wider border-b border-white/[0.04]">
                <span>Üye</span>
                <span className="text-right">Tıklama</span>
                <span className="text-right">Link</span>
                <span className="text-right">Toplam</span>
              </div>

              <div className="space-y-1 mt-1">
                {analytics.members
                  .sort((a, b) => b.clicksInPeriod - a.clicksInPeriod)
                  .map((member, index) => (
                    <div
                      key={member.userId}
                      className="sm:grid sm:grid-cols-[1fr_100px_80px_100px] sm:gap-4 flex flex-col gap-2 items-start sm:items-center rounded-xl bg-zinc-800/20 hover:bg-zinc-800/40 border border-transparent hover:border-white/[0.04] p-3.5 sm:p-4 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold text-zinc-500 w-5 text-center tabular-nums">
                          {index + 1}
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-700 text-sm font-medium text-white overflow-hidden shrink-0">
                          {member.avatarUrl ? (
                            <img
                              src={getImageUrl(member.avatarUrl, 64)}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            (member.displayName || member.username)
                              .charAt(0)
                              .toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">
                            {member.displayName || member.username}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {roleIcon(member.role)}
                            <span className="text-[11px] text-zinc-500">
                              @{member.username}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="sm:text-right flex sm:block items-center gap-2">
                        <p className="text-sm font-bold text-white tabular-nums">
                          {member.clicksInPeriod.toLocaleString("tr-TR")}
                        </p>
                        <p className="text-[10px] text-zinc-500 sm:mt-0.5">tıklama</p>
                      </div>
                      <div className="sm:text-right flex sm:block items-center gap-2">
                        <p className="text-sm font-semibold text-zinc-300 tabular-nums">
                          {member.linkCount}
                        </p>
                        <p className="text-[10px] text-zinc-500 sm:mt-0.5">link</p>
                      </div>
                      <div className="sm:text-right flex sm:block items-center gap-2">
                        <p className="text-sm font-semibold text-zinc-400 tabular-nums">
                          {member.allTimeClicks.toLocaleString("tr-TR")}
                        </p>
                        <p className="text-[10px] text-zinc-500 sm:mt-0.5">toplam</p>
                      </div>
                    </div>
                  ))}
              </div>
            </motion.div>
          </>
        ) : (
          <div className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-12 text-center">
            <IconChartBar className="h-8 w-8 text-zinc-700 mx-auto mb-3" />
            <p className="text-sm text-zinc-400">Analitik verisi yüklenemedi</p>
          </div>
        )}
      </motion.div>
    );
  };

  if (!canAccessAgency) {
    return (
      <div>
        <Header title="Ajans" />
        <div className="p-4 sm:p-6 lg:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-lg py-16"
          >
            <p className="text-2xl mb-4">🏢</p>
            <h2 className="text-xl font-bold text-white mb-2">
              Müşterilerinin linklerini tek panelden yönet
            </h2>
            <p className="text-sm text-zinc-400 mb-4 leading-relaxed max-w-md">
              Ajans oluştur, ekibini davet et, herkesin analitiğini tek yerden takip et.
            </p>

            {/* Concrete example */}
            <div className="rounded-xl border border-white/6 bg-zinc-900/80 p-4 mb-8 max-w-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 border border-brand-500/10">
                  <IconBuilding className="h-4 w-4 text-brand-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Kreatif Ajans</p>
                  <p className="text-[11px] text-zinc-500">4 üye · 12 sayfa</p>
                </div>
              </div>
              <div className="space-y-1.5">
                {["@zeynep — 1,240 tıklama", "@mert — 890 tıklama", "@elif — 650 tıklama"].map((member) => (
                  <div key={member} className="flex items-center gap-2 text-xs text-zinc-500 pl-1">
                    <span className="h-1 w-1 rounded-full bg-zinc-600" />
                    {member}
                  </div>
                ))}
              </div>
            </div>

            <Link href="/dashboard/billing">
              <Button variant="primary" size="md">
                <IconSparkles className="h-4 w-4 mr-1.5" />
                Pro Plana Yükselt
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Ajans" />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl">
        {view === "list" && renderList()}
        {view === "detail" && renderDetail()}
        {view === "analytics" && renderAnalytics()}
      </div>

      {/* Create Agency Dialog */}
      <Dialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        title="Yeni Ajans Oluştur"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Ajans Adı
            </label>
            <input
              type="text"
              value={newAgencyName}
              onChange={(e) => setNewAgencyName(e.target.value)}
              placeholder="Ajansının adını gir..."
              className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowCreateDialog(false)}
            >
              İptal
            </Button>
            <Button
              size="sm"
              onClick={handleCreate}
              isLoading={creating}
              disabled={!newAgencyName.trim()}
            >
              Oluştur
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Invite Member Dialog */}
      <Dialog
        open={showInviteDialog}
        onClose={() => setShowInviteDialog(false)}
        title="Üye Davet Et"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              E-posta Adresi
            </label>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="ornek@email.com"
              className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Rol
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setInviteRole("member")}
                className={cn(
                  "flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors",
                  inviteRole === "member"
                    ? "border-brand-500/50 bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20"
                    : "border-white/[0.06] bg-zinc-800 text-zinc-400 hover:border-white/[0.12]"
                )}
              >
                Üye
              </button>
              <button
                onClick={() => setInviteRole("admin")}
                className={cn(
                  "flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors",
                  inviteRole === "admin"
                    ? "border-brand-500/50 bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20"
                    : "border-white/[0.06] bg-zinc-800 text-zinc-400 hover:border-white/[0.12]"
                )}
              >
                Yönetici
              </button>
            </div>
          </div>
          <p className="text-xs text-zinc-500">
            Davet edilen kullanıcı, ajans sekmesindeki bekleyen davetler
            bölümünden daveti kabul edebilir.
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowInviteDialog(false)}
            >
              İptal
            </Button>
            <Button
              size="sm"
              onClick={handleInvite}
              isLoading={inviting}
              disabled={!inviteEmail.trim()}
            >
              Davet Gönder
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Edit Campaign Dialog */}
      <Dialog
        open={showEditCampaignDialog}
        onClose={() => setShowEditCampaignDialog(false)}
        title="Kampanyayı Düzenle"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Link Başlığı
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              URL
            </label>
            <input
              type="url"
              value={editUrl}
              onChange={(e) => setEditUrl(e.target.value)}
              className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-zinc-800 px-4 py-3">
            <span className="text-sm text-zinc-300">Aktif</span>
            <button
              type="button"
              onClick={() => setEditIsActive(!editIsActive)}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                editIsActive ? "bg-brand-500" : "bg-zinc-600"
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform",
                  editIsActive ? "translate-x-5" : "translate-x-0"
                )}
              />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Başlangıç Zamanı
              </label>
              <input
                type="datetime-local"
                value={editScheduledStart}
                onChange={(e) => setEditScheduledStart(e.target.value)}
                className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-3 py-2.5 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Bitiş Zamanı
              </label>
              <input
                type="datetime-local"
                value={editScheduledEnd}
                onChange={(e) => setEditScheduledEnd(e.target.value)}
                className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-3 py-2.5 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 [color-scheme:dark]"
              />
            </div>
          </div>
          {editingCampaign && (
            <div className="rounded-xl bg-zinc-800/50 border border-white/[0.04] px-4 py-3">
              <p className="text-xs text-zinc-500">
                {editingCampaign.memberCount} üyenin linkine uygulanacak
              </p>
            </div>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowEditCampaignDialog(false)}
            >
              İptal
            </Button>
            <Button
              size="sm"
              onClick={handleUpdateCampaign}
              isLoading={updatingCampaign}
              disabled={!editTitle.trim() || !editUrl.trim()}
            >
              Güncelle
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Bulk Link Dialog */}
      <Dialog
        open={showBulkLinkDialog}
        onClose={() => setShowBulkLinkDialog(false)}
        title="Toplu Link Ekle"
      >
        <div className="space-y-4">
          {bulkLinkResult ? (
            <div className="rounded-xl bg-green-500/10 border border-green-500/20 p-6 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/20 mx-auto mb-3">
                <IconCheck className="h-5 w-5 text-green-400" />
              </div>
              <p className="text-sm font-medium text-green-400">
                {bulkLinkResult}
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Link Başlığı
                </label>
                <input
                  type="text"
                  value={bulkLinkTitle}
                  onChange={(e) => setBulkLinkTitle(e.target.value)}
                  placeholder="Örn: Kampanya Sayfası"
                  className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  URL
                </label>
                <input
                  type="url"
                  value={bulkLinkUrl}
                  onChange={(e) => setBulkLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              {/* Member selection */}
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Hedef Üyeler
                </label>
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={() => {
                      setBulkLinkAllMembers(true);
                      setBulkLinkSelectedMembers([]);
                    }}
                    className={cn(
                      "flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                      bulkLinkAllMembers
                        ? "border-brand-500/50 bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20"
                        : "border-white/[0.06] bg-zinc-800 text-zinc-400 hover:border-white/[0.12]"
                    )}
                  >
                    Tüm Üyeler
                  </button>
                  <button
                    onClick={() => setBulkLinkAllMembers(false)}
                    className={cn(
                      "flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                      !bulkLinkAllMembers
                        ? "border-brand-500/50 bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20"
                        : "border-white/[0.06] bg-zinc-800 text-zinc-400 hover:border-white/[0.12]"
                    )}
                  >
                    Seçili Üyeler
                  </button>
                </div>

                {!bulkLinkAllMembers && selectedAgency && (
                  <div className="space-y-1 max-h-40 overflow-y-auto rounded-xl border border-white/[0.04] bg-zinc-800/50 p-2">
                    {selectedAgency.members.map((member) => (
                      <label
                        key={member.userId}
                        className="flex items-center gap-2.5 rounded-lg p-2.5 cursor-pointer hover:bg-white/[0.04] transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={bulkLinkSelectedMembers.includes(
                            member.userId
                          )}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setBulkLinkSelectedMembers((prev) => [
                                ...prev,
                                member.userId,
                              ]);
                            } else {
                              setBulkLinkSelectedMembers((prev) =>
                                prev.filter((id) => id !== member.userId)
                              );
                            }
                          }}
                          className="rounded border-white/20 bg-zinc-700 text-brand-500 focus:ring-brand-500"
                        />
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-xs font-medium text-white overflow-hidden">
                          {member.avatarUrl ? (
                            <img
                              src={getImageUrl(member.avatarUrl, 64)}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            (member.displayName || member.username)
                              .charAt(0)
                              .toUpperCase()
                          )}
                        </div>
                        <span className="text-sm text-white">
                          {member.displayName || member.username}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-brand-500/5 border border-brand-500/10 px-4 py-3">
                <p className="text-xs text-zinc-400">
                  Eklenen link, üyelerin ana sayfasındaki öne çıkarılan bağlantıların en üstüne sabitlenecektir.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowBulkLinkDialog(false)}
                >
                  İptal
                </Button>
                <Button
                  size="sm"
                  onClick={handleBulkLink}
                  isLoading={addingBulkLink}
                  disabled={
                    !bulkLinkTitle.trim() ||
                    !bulkLinkUrl.trim() ||
                    (!bulkLinkAllMembers &&
                      bulkLinkSelectedMembers.length === 0)
                  }
                >
                  <IconExternalLink className="h-4 w-4 mr-1.5" />
                  Tümüne Ekle
                </Button>
              </div>
            </>
          )}
        </div>
      </Dialog>

      {/* Upgrade to Business Dialog */}
      <ProUpgradeDialog
        open={showUpgradeDialog}
        onClose={() => setShowUpgradeDialog(false)}
        defaultPlan="business"
      />
    </div>
  );
}
