"use client";

import { useState, useMemo } from "react";
import {
  BriefcaseBusiness,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Eye,
  EyeOff,
  ExternalLink,
  Search,
  Inbox,
  Settings,
  CheckCircle2,
  Clock,
  Calendar,
  MapPin,
  Star,
} from "lucide-react";
import {
  IrcDomainKey,
  IrcProgram,
  IrcProgramFormat,
  IrcProgramType,
  IrcRequest,
  IrcRequestStatus,
  IrcSettings,
} from "@/types/database";
import {
  IRC_DOMAINS,
  IRC_FORMATS,
  IRC_PROGRAM_TYPES,
  IRC_REQUEST_STATUSES,
  IRC_REQUEST_TYPES,
} from "@/lib/data/irc-constants";
import { FileUploadZone } from "./FileUploadZone";

interface IrcAdminManagerProps {
  initialPrograms: IrcProgram[];
  initialRequests: IrcRequest[];
  initialSettings: IrcSettings;
}

type AdminTab = "programs" | "requests" | "settings";

const EMPTY_PROGRAM_FORM = {
  id: "",
  title: "",
  slug: "",
  type: "formation_inter" as IrcProgramType,
  domain: "management_leadership" as IrcDomainKey,
  short_summary: "",
  description: "",
  objectivesText: "",
  target_audience: "Cadres, managers, DRH et équipes opérationnelles",
  duration: "2 jours (14h)",
  format: "presentiel" as IrcProgramFormat,
  next_date: "",
  location: "Dakar (Point E) / Intra-entreprise",
  financing_eligible: "Éligible 3FPT / ONFP",
  price_label: "Sur devis",
  image_url: "",
  is_featured: false,
  is_active: true,
  order_index: 1,
};

export function IrcAdminManager({
  initialPrograms,
  initialRequests,
  initialSettings,
}: IrcAdminManagerProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("programs");
  const [programs, setPrograms] = useState<IrcProgram[]>(initialPrograms);
  const [requests, setRequests] = useState<IrcRequest[]>(initialRequests);
  const [settings, setSettings] = useState<IrcSettings>(initialSettings);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<IrcProgramType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<IrcRequestStatus | "all">("all");

  // Modal program state
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [programForm, setProgramForm] = useState(EMPTY_PROGRAM_FORM);
  const [savingProgram, setSavingProgram] = useState(false);

  // Request notes editing
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingRequestId, setSavingRequestId] = useState<string | null>(null);

  // Settings saving
  const [savingSettings, setSavingSettings] = useState(false);

  // Feedback banner
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const notify = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const newRequestsCount = useMemo(
    () => requests.filter((r) => r.status === "nouveau").length,
    [requests]
  );

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return programs.filter((p) => {
      const matchType = typeFilter === "all" || p.type === typeFilter;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.short_summary.toLowerCase().includes(q) ||
        IRC_DOMAINS[p.domain]?.label.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [programs, searchQuery, typeFilter]);

  const filteredRequests = useMemo(() => {
    return requests.filter(
      (r) => statusFilter === "all" || r.status === statusFilter
    );
  }, [requests, statusFilter]);

  // =========================================================================
  // HANDLERS : PROGRAMMES & SÉMINAIRES
  // =========================================================================

  const openCreateProgram = () => {
    setProgramForm({
      ...EMPTY_PROGRAM_FORM,
      order_index: programs.length + 1,
    });
    setShowProgramModal(true);
  };

  const openEditProgram = (prog: IrcProgram) => {
    setProgramForm({
      id: prog.id,
      title: prog.title,
      slug: prog.slug,
      type: prog.type,
      domain: prog.domain,
      short_summary: prog.short_summary,
      description: prog.description,
      objectivesText: (prog.objectives || []).join("\n"),
      target_audience: prog.target_audience,
      duration: prog.duration,
      format: prog.format,
      next_date: prog.next_date || "",
      location: prog.location || "",
      financing_eligible: prog.financing_eligible || "",
      price_label: prog.price_label || "",
      image_url: prog.image_url || "",
      is_featured: prog.is_featured,
      is_active: prog.is_active,
      order_index: prog.order_index,
    });
    setShowProgramModal(true);
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProgram(true);

    const payload = {
      id: programForm.id || undefined,
      title: programForm.title.trim(),
      slug: programForm.slug.trim() || undefined,
      type: programForm.type,
      domain: programForm.domain,
      short_summary: programForm.short_summary.trim(),
      description: programForm.description.trim(),
      objectives: programForm.objectivesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      target_audience: programForm.target_audience.trim(),
      duration: programForm.duration.trim(),
      format: programForm.format,
      next_date: programForm.next_date.trim() || null,
      location: programForm.location.trim() || null,
      financing_eligible: programForm.financing_eligible.trim() || null,
      price_label: programForm.price_label.trim() || null,
      image_url: programForm.image_url.trim() || null,
      is_featured: programForm.is_featured,
      is_active: programForm.is_active,
      order_index: Number(programForm.order_index) || 1,
    };

    try {
      const url = programForm.id
        ? `/api/admin/irc/programs/${programForm.id}`
        : "/api/admin/irc/programs";
      const method = programForm.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        notify("error", json.error || "Erreur lors de la sauvegarde.");
      } else {
        const saved: IrcProgram = json.data;
        setPrograms((prev) => {
          const exists = prev.some((p) => p.id === saved.id);
          const next = exists
            ? prev.map((p) => (p.id === saved.id ? saved : p))
            : [...prev, saved];
          return next.sort((a, b) => a.order_index - b.order_index);
        });
        setShowProgramModal(false);
        notify("success", "Programme IRC enregistré avec succès.");
      }
    } catch {
      notify("error", "Erreur réseau lors de l'enregistrement.");
    } finally {
      setSavingProgram(false);
    }
  };

  const handleToggleActive = async (prog: IrcProgram) => {
    try {
      const res = await fetch(`/api/admin/irc/programs/${prog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...prog, is_active: !prog.is_active }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setPrograms((prev) =>
          prev.map((p) => (p.id === prog.id ? json.data : p))
        );
        notify(
          "success",
          json.data.is_active
            ? "Programme publié sur la page IRC."
            : "Programme masqué du catalogue public."
        );
      }
    } catch {
      notify("error", "Impossible de modifier la visibilité.");
    }
  };

  const handleDeleteProgram = async (prog: IrcProgram) => {
    if (
      !window.confirm(
        `Supprimer définitivement "${prog.title}" du catalogue IRC ?`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/irc/programs/${prog.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setPrograms((prev) => prev.filter((p) => p.id !== prog.id));
        notify("success", "Programme supprimé.");
      } else {
        notify("error", json.error || "Suppression impossible.");
      }
    } catch {
      notify("error", "Erreur réseau lors de la suppression.");
    }
  };

  // =========================================================================
  // HANDLERS : DEMANDES & INSCRIPTIONS
  // =========================================================================

  const handleUpdateRequest = async (
    reqItem: IrcRequest,
    patch: { status?: IrcRequestStatus; admin_notes?: string }
  ) => {
    setSavingRequestId(reqItem.id);
    try {
      const res = await fetch(`/api/admin/irc/requests/${reqItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setRequests((prev) =>
          prev.map((r) => (r.id === reqItem.id ? json.data : r))
        );
        notify("success", "Demande mise à jour.");
      } else {
        notify("error", json.error || "Mise à jour impossible.");
      }
    } catch {
      notify("error", "Erreur réseau.");
    } finally {
      setSavingRequestId(null);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    if (!window.confirm("Supprimer cette demande IRC ?")) return;
    try {
      const res = await fetch(`/api/admin/irc/requests/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setRequests((prev) => prev.filter((r) => r.id !== id));
        notify("success", "Demande supprimée.");
      }
    } catch {
      notify("error", "Erreur lors de la suppression.");
    }
  };

  // =========================================================================
  // HANDLERS : PARAMÈTRES IRC
  // =========================================================================

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/irc/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSettings(json.data);
        notify("success", "Paramètres IRC mis à jour.");
      } else {
        notify("error", json.error || "Erreur de sauvegarde.");
      }
    } catch {
      notify("error", "Erreur réseau.");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-afi-red">
            <BriefcaseBusiness className="w-4 h-4" />
            <span>Executive Education · IRC</span>
          </div>
          <h1 className="font-heading font-black text-2xl sm:text-3xl text-slate-900 tracking-tight">
            Gestion IRC (Formations, Séminaires &amp; Demandes)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Administrez le catalogue de l&apos;Institut International de Renforcement de Capacités et suivez les demandes entreprises.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="/executive-education/irc"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-950 text-xs font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            <span>Voir la page IRC</span>
          </a>

          {activeTab === "programs" && (
            <button
              type="button"
              onClick={openCreateProgram}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-afi-red hover:bg-red-700 text-white text-xs font-bold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Nouvelle formation / séminaire</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Notification (100% opaque, zéro pastel) */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between ${
            feedback.type === "success"
              ? "bg-emerald-600 text-white"
              : "bg-red-600 text-white"
          }`}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {feedback.text}
          </span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Formations &amp; Séminaires
            </p>
            <p className="font-heading font-black text-2xl text-slate-900 mt-1">
              {programs.length}
            </p>
            <p className="text-xs font-semibold text-emerald-600 mt-0.5">
              {programs.filter((p) => p.is_active).length} actifs en ligne
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-afi-navy text-white flex items-center justify-center">
            <BriefcaseBusiness className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Demandes &amp; Inscriptions
            </p>
            <p className="font-heading font-black text-2xl text-slate-900 mt-1">
              {requests.length}
            </p>
            <p className="text-xs font-semibold text-afi-red mt-0.5">
              {newRequestsCount} nouvelle(s) à traiter
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-afi-red text-white flex items-center justify-center">
            <Inbox className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Domaines d&apos;expertise
            </p>
            <p className="font-heading font-black text-2xl text-slate-900 mt-1">
              {Object.keys(IRC_DOMAINS).length}
            </p>
            <p className="text-xs font-semibold text-blue-600 mt-0.5">
              Inter, Intra, Séminaires &amp; Plans
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
            <Star className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("programs")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "programs"
              ? "bg-afi-navy text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:text-slate-950"
          }`}
        >
          <BriefcaseBusiness className="w-3.5 h-3.5" />
          <span>Formations &amp; Séminaires ({programs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("requests")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "requests"
              ? "bg-afi-navy text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:text-slate-950"
          }`}
        >
          <Inbox className="w-3.5 h-3.5" />
          <span>Demandes &amp; Inscriptions ({requests.length})</span>
          {newRequestsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-afi-red text-white text-[10px] font-mono">
              {newRequestsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("settings")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "settings"
              ? "bg-afi-navy text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:text-slate-950"
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Paramètres IRC</span>
        </button>
      </div>

      {/* =====================================================================
          ONGLET 1 : CATALOGUE FORMATIONS & SÉMINAIRES
          ===================================================================== */}
      {activeTab === "programs" && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une formation, un séminaire ou un domaine..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-afi-navy"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as IrcProgramType | "all")
              }
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-afi-navy"
            >
              <option value="all">Tous les types</option>
              {(Object.keys(IRC_PROGRAM_TYPES) as IrcProgramType[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {IRC_PROGRAM_TYPES[key].label}
                  </option>
                )
              )}
            </select>
          </div>

          {/* List */}
          <div className="space-y-3">
            {filteredPrograms.map((prog) => {
              const typeMeta = IRC_PROGRAM_TYPES[prog.type];
              return (
                <div
                  key={prog.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                          typeMeta?.adminBadgeClass || "bg-slate-800 text-white"
                        }`}
                      >
                        {typeMeta?.shortLabel || prog.type}
                      </span>
                      <span className="text-xs font-bold text-slate-600">
                        {IRC_DOMAINS[prog.domain]?.shortLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          prog.is_active ? "text-emerald-600" : "text-slate-400"
                        }`}
                      >
                        {prog.is_active ? (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Publié
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Masqué
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-base text-slate-900">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {prog.short_summary}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {prog.duration} · {IRC_FORMATS[prog.format]}
                      </span>
                      {prog.next_date && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {prog.next_date}
                        </span>
                      )}
                      {prog.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {prog.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(prog)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition-colors"
                      title={prog.is_active ? "Masquer" : "Publier"}
                    >
                      {prog.is_active ? "Masquer" : "Publier"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditProgram(prog)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-afi-navy hover:bg-slate-900 text-white text-xs font-semibold transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Modifier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProgram(prog)}
                      className="p-2 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredPrograms.length === 0 && (
              <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-sm text-slate-500">
                Aucun programme IRC trouvé.
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          ONGLET 2 : DEMANDES D'OFFRES & INSCRIPTIONS
          ===================================================================== */}
      {activeTab === "requests" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "nouveau", "en_cours", "traite", "archive"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    statusFilter === st
                      ? "bg-afi-navy text-white"
                      : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  {st === "all"
                    ? `Toutes (${requests.length})`
                    : `${IRC_REQUEST_STATUSES[st].label} (${
                        requests.filter((r) => r.status === st).length
                      })`}
                </button>
              )
            )}
          </div>

          {filteredRequests.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-2">
              <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Aucune demande IRC pour le moment.
              </p>
              <p className="text-xs text-slate-500">
                Les demandes d&apos;offres, plans de formation et inscriptions soumises sur /executive-education/irc apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((reqItem) => {
                const typeMeta = IRC_REQUEST_TYPES[reqItem.request_type];
                const statusMeta = IRC_REQUEST_STATUSES[reqItem.status];
                const currentNote =
                  notesDraft[reqItem.id] ?? reqItem.admin_notes ?? "";

                return (
                  <div
                    key={reqItem.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                              statusMeta.adminBadgeClass
                            }`}
                          >
                            {statusMeta.label}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                              typeMeta?.adminBadgeClass ||
                              "bg-slate-800 text-white"
                            }`}
                          >
                            {typeMeta?.label || reqItem.request_type}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {new Date(reqItem.created_at).toLocaleString("fr-FR")}
                          </span>
                        </div>

                        <h3 className="font-heading font-bold text-base text-slate-900">
                          {reqItem.organization_name} — {reqItem.contact_name}
                          {reqItem.contact_role ? ` (${reqItem.contact_role})` : ""}
                        </h3>

                        {reqItem.program_title && (
                          <p className="text-xs font-bold text-afi-red">
                            Session demandée : {reqItem.program_title}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={reqItem.status}
                          disabled={savingRequestId === reqItem.id}
                          onChange={(e) =>
                            handleUpdateRequest(reqItem, {
                              status: e.target.value as IrcRequestStatus,
                            })
                          }
                          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800"
                        >
                          {(
                            Object.keys(IRC_REQUEST_STATUSES) as IrcRequestStatus[]
                          ).map((st) => (
                            <option key={st} value={st}>
                              {IRC_REQUEST_STATUSES[st].label}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleDeleteRequest(reqItem.id)}
                          className="p-2 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-slate-600 pt-2 border-t border-slate-100">
                      <div>
                        <span className="font-bold text-slate-900">E-mail : </span>
                        {reqItem.email}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Tél : </span>
                        {reqItem.phone}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Effectif : </span>
                        {reqItem.participants_count || "Non précisé"}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Financement : </span>
                        {reqItem.financing_interest || "Non précisé"}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 whitespace-pre-line">
                      {reqItem.message}
                    </p>

                    {/* Notes internes */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={currentNote}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({
                            ...prev,
                            [reqItem.id]: e.target.value,
                          }))
                        }
                        placeholder="Ajouter une note de suivi interne (devis envoyé, rappel prévu...)"
                        className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-afi-navy"
                      />
                      <button
                        type="button"
                        disabled={savingRequestId === reqItem.id}
                        onClick={() =>
                          handleUpdateRequest(reqItem, {
                            admin_notes: currentNote,
                          })
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-afi-navy hover:bg-slate-900 text-white text-xs font-bold transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Enregistrer la note</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          ONGLET 3 : PARAMÈTRES INSTITUTIONNELS IRC
          ===================================================================== */}
      {activeTab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-2xl p-6 border border-slate-200 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                Accroche principale (Hero IRC)
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) =>
                  setSettings({ ...settings, tagline: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                Texte d&apos;introduction
              </label>
              <textarea
                rows={3}
                value={settings.intro_text}
                onChange={(e) =>
                  setSettings({ ...settings, intro_text: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                E-mail IRC
              </label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Téléphone IRC
              </label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) =>
                  setSettings({ ...settings, phone: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Adresse physique
              </label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) =>
                  setSettings({ ...settings, address: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Lien LinkedIn IRC (optionnel)
              </label>
              <input
                type="url"
                value={settings.linkedin_url || ""}
                onChange={(e) =>
                  setSettings({ ...settings, linkedin_url: e.target.value })
                }
                placeholder="https://www.linkedin.com/company/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Indicateurs clés (4 chiffres du Hero)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {settings.stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-slate-200 space-y-2"
                >
                  <input
                    type="text"
                    value={stat.value}
                    onChange={(e) => {
                      const next = [...settings.stats];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setSettings({ ...settings, stats: next });
                    }}
                    placeholder="Valeur (ex: 100%)"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm font-bold text-slate-900"
                  />
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => {
                      const next = [...settings.stats];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setSettings({ ...settings, stats: next });
                    }}
                    placeholder="Libellé"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-afi-red hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>
                {savingSettings
                  ? "Enregistrement..."
                  : "Enregistrer les paramètres IRC"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* =====================================================================
          MODALE CRÉATION / ÉDITION PROGRAMME IRC
          ===================================================================== */}
      {showProgramModal && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setShowProgramModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="font-heading font-black text-lg text-slate-900">
                {programForm.id
                  ? "Modifier la formation / séminaire IRC"
                  : "Nouvelle formation / séminaire IRC"}
              </h2>
              <button
                type="button"
                onClick={() => setShowProgramModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProgram} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Intitulé officiel *
                </label>
                <input
                  type="text"
                  required
                  value={programForm.title}
                  onChange={(e) =>
                    setProgramForm({ ...programForm, title: e.target.value })
                  }
                  placeholder="Ex: Leadership Stratégique & Pilotage d'Équipes"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Type de prestation
                  </label>
                  <select
                    value={programForm.type}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        type: e.target.value as IrcProgramType,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white"
                  >
                    {(Object.keys(IRC_PROGRAM_TYPES) as IrcProgramType[]).map(
                      (key) => (
                        <option key={key} value={key}>
                          {IRC_PROGRAM_TYPES[key].label}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Domaine d&apos;expertise
                  </label>
                  <select
                    value={programForm.domain}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        domain: e.target.value as IrcDomainKey,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white"
                  >
                    {(Object.keys(IRC_DOMAINS) as IrcDomainKey[]).map((key) => (
                      <option key={key} value={key}>
                        {IRC_DOMAINS[key].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Résumé court (carte catalogue) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={programForm.short_summary}
                  onChange={(e) =>
                    setProgramForm({
                      ...programForm,
                      short_summary: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Description détaillée
                </label>
                <textarea
                  rows={3}
                  value={programForm.description}
                  onChange={(e) =>
                    setProgramForm({
                      ...programForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Objectifs opérationnels (1 objectif par ligne)
                </label>
                <textarea
                  rows={3}
                  value={programForm.objectivesText}
                  onChange={(e) =>
                    setProgramForm({
                      ...programForm,
                      objectivesText: e.target.value,
                    })
                  }
                  placeholder={"Objectif 1\nObjectif 2\nObjectif 3"}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Durée
                  </label>
                  <input
                    type="text"
                    value={programForm.duration}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        duration: e.target.value,
                      })
                    }
                    placeholder="Ex: 3 jours (21h)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Format
                  </label>
                  <select
                    value={programForm.format}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        format: e.target.value as IrcProgramFormat,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white"
                  >
                    <option value="presentiel">Présentiel</option>
                    <option value="distanciel">Distanciel</option>
                    <option value="hybride">Hybride</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Ordre d&apos;affichage
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={programForm.order_index}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        order_index: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Public cible
                  </label>
                  <input
                    type="text"
                    value={programForm.target_audience}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        target_audience: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Prochaine date / Calendrier
                  </label>
                  <input
                    type="text"
                    value={programForm.next_date}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        next_date: e.target.value,
                      })
                    }
                    placeholder="Ex: 15-17 Mai 2026 · Dakar"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Lieu
                  </label>
                  <input
                    type="text"
                    value={programForm.location}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        location: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Éligibilité financement
                  </label>
                  <input
                    type="text"
                    value={programForm.financing_eligible}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        financing_eligible: e.target.value,
                      })
                    }
                    placeholder="Ex: Éligible 3FPT / ONFP"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <FileUploadZone
                  label="Image de couverture (carte catalogue)"
                  accept="image"
                  value={programForm.image_url}
                  onChange={(url) =>
                    setProgramForm({ ...programForm, image_url: url })
                  }
                  helpText="Format paysage recommandé (16:10). Si laissé vide, une image métier par défaut est utilisée."
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={programForm.is_active}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        is_active: e.target.checked,
                      })
                    }
                  />
                  <span>Publié sur le site</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={programForm.is_featured}
                    onChange={(e) =>
                      setProgramForm({
                        ...programForm,
                        is_featured: e.target.checked,
                      })
                    }
                  />
                  <span>Mettre en avant</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowProgramModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingProgram}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-afi-red hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>
                    {savingProgram ? "Enregistrement..." : "Enregistrer"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
