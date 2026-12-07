import crypto from "crypto";
import {
  IrcProgram,
  IrcRequest,
  IrcRequestStatus,
  IrcSettings,
} from "@/types/database";
import { readCmsStore, writeCmsStore } from "./cms-store";
import {
  getSiteSettingJson,
  setSiteSettingJson,
} from "@/lib/supabase/admin";

const IRC_PROGRAMS_KEY = "irc_programs_catalog";
const IRC_REQUESTS_KEY = "irc_requests_inbox";
const IRC_SETTINGS_KEY = "irc_settings_config";

export const DEFAULT_IRC_SETTINGS: IrcSettings = {
  tagline: "Développez vos talents, renforcez vos équipes.",
  intro_text:
    "Nous sommes l'Institut International de Renforcement de Capacités (IRC). Nous accompagnons les organisations dans le développement des compétences de leurs équipes et dans la mise en place de plans de formation structurés et opérationnels.",
  email: "irc@afi-ue.sn",
  phone: "+221 33 824 71 10",
  whatsapp: "+221 77 508 87 28",
  address: "Campus AFI-L'UE, Zone B / Point E, Dakar, Sénégal",
  linkedin_url: "",
  stats: [
    { value: "2", label: "Pôles d'expertise dédiés" },
    { value: "6", label: "Domaines stratégiques" },
    { value: "100%", label: "Approche opérationnelle" },
    { value: "3FPT & ONFP", label: "Appui financements" },
  ],
};

export const DEFAULT_IRC_PROGRAMS: IrcProgram[] = [
  {
    id: "irc-prog-01",
    title: "Leadership Stratégique & Pilotage d'Équipes Performantes",
    slug: "leadership-strategique-pilotage-equipes",
    type: "seminaire",
    domain: "management_leadership",
    short_summary:
      "Renforcez votre posture managériale, mobilisez vos collaborateurs et transformez la stratégie en résultats mesurables.",
    description:
      "Un séminaire intensif conçu pour les managers, chefs de département et directeurs souhaitant structurer leur leadership, conduire le changement avec clarté et développer l'engagement durable de leurs équipes.",
    objectives: [
      "Affirmer sa posture de leader et adapter son style de management",
      "Fixer des objectifs clairs et piloter la performance collective",
      "Prévenir et résoudre les tensions tout en fédérant autour de la vision",
    ],
    target_audience: "Directeurs, chefs de service, managers et cadres dirigeants",
    duration: "3 jours (21h)",
    format: "presentiel",
    next_date: "Session trimestrielle · Dakar",
    location: "Dakar (Point E) / Intra-entreprise",
    financing_eligible: "Éligible 3FPT / ONFP",
    price_label: "Sur devis",
    image_url: "/images/formations/master-strategie-manageriale-a-linternationale.jpg",
    brochure_url: null,
    is_featured: true,
    is_active: true,
    order_index: 1,
    created_at: "2026-10-01T09:00:00.000Z",
    updated_at: "2026-10-01T09:00:00.000Z",
  },
  {
    id: "irc-prog-02",
    title: "Élaboration, Budgétisation & Pilotage du Plan de Formation",
    slug: "elaboration-pilotage-plan-de-formation",
    type: "plan_formation",
    domain: "plan_formation",
    short_summary:
      "Maîtrisez la méthodologie complète d'ingénierie de formation et la mobilisation des financements 3FPT et ONFP.",
    description:
      "Un parcours opérationnel permettant aux DRH et responsables formation de conduire un diagnostic des compétences, bâtir un plan de formation réaliste, monter des dossiers de financement recevables et évaluer le retour sur investissement.",
    objectives: [
      "Réaliser un recueil et un diagnostic fiable des besoins en compétences",
      "Prioriser, planifier et budgétiser les actions de formation annuelles",
      "Structurer les dossiers de financement auprès du 3FPT et de l'ONFP",
    ],
    target_audience: "DRH, responsables formation, chargés RH, administrations",
    duration: "3 jours (21h)",
    format: "hybride",
    next_date: "Prochaine cohorte · Sur inscription",
    location: "Dakar / Intra-organisation",
    financing_eligible: "Éligible 3FPT / ONFP",
    price_label: "Sur devis",
    image_url: "/images/formations/card-rh.jpg",
    brochure_url: null,
    is_featured: true,
    is_active: true,
    order_index: 2,
    created_at: "2026-10-01T09:00:00.000Z",
    updated_at: "2026-10-01T09:00:00.000Z",
  },
  {
    id: "irc-prog-03",
    title: "Négociation Commerciale B2B & Excellence Relation Client",
    slug: "negociation-commerciale-relation-client",
    type: "formation_inter",
    domain: "commercial_client",
    short_summary:
      "Structurez votre démarche de prospection, défendez vos marges et fidélisez durablement vos clients grands comptes.",
    description:
      "Une formation pratique basée sur des mises en situation réelles pour maîtriser chaque étape du cycle de vente, traiter les objections avec assurance et instaurer une relation client différenciante.",
    objectives: [
      "Préparer et conduire des entretiens de négociation à forte valeur ajoutée",
      "Construire une argumentation centrée sur les bénéfices client",
      "Mettre en place des indicateurs de suivi et de fidélisation",
    ],
    target_audience: "Commerciaux, chargés d'affaires, responsables relation client",
    duration: "2 jours (14h)",
    format: "presentiel",
    next_date: "Calendrier ouvert · Dakar",
    location: "Dakar (Point E)",
    financing_eligible: "Éligible 3FPT / ONFP",
    price_label: "Sur devis",
    image_url: "/images/formations/card-marketing.jpg",
    brochure_url: null,
    is_featured: true,
    is_active: true,
    order_index: 3,
    created_at: "2026-10-01T09:00:00.000Z",
    updated_at: "2026-10-01T09:00:00.000Z",
  },
  {
    id: "irc-prog-04",
    title: "Gestion des Talents, GPEC & Évaluation de la Performance",
    slug: "gestion-talents-gpec-evaluation-performance",
    type: "formation_intra",
    domain: "rh_competences",
    short_summary:
      "Déployez des référentiels métiers clairs et des entretiens annuels orientés développement des compétences.",
    description:
      "Accompagnement intra-entreprise sur-mesure pour doter vos équipes RH et vos managers d'outils concrets d'évaluation, de cartographie des compétences et de fidélisation des talents clés.",
    objectives: [
      "Concevoir un référentiel emplois et compétences adapté à votre structure",
      "Outiller les managers pour des entretiens d'évaluation constructifs",
      "Relier évaluation individuelle et parcours de montée en compétences",
    ],
    target_audience: "Équipes RH, managers de proximité, directions générales",
    duration: "2 à 3 jours (sur-mesure)",
    format: "presentiel",
    next_date: "À la demande (Intra)",
    location: "Dans vos locaux ou au Campus AFI-L'UE",
    financing_eligible: "Éligible 3FPT / ONFP",
    price_label: "Sur devis",
    image_url: "/images/formations/master-management-des-ressources-humaines.jpg",
    brochure_url: null,
    is_featured: false,
    is_active: true,
    order_index: 4,
    created_at: "2026-10-01T09:00:00.000Z",
    updated_at: "2026-10-01T09:00:00.000Z",
  },
  {
    id: "irc-prog-05",
    title: "Efficacité Professionnelle, Priorités & Gestion de Projet",
    slug: "efficacite-professionnelle-gestion-projet",
    type: "atelier",
    domain: "efficacite_pro",
    short_summary:
      "Gagnez en impact au quotidien grâce à des méthodes éprouvées d'organisation, de communication et de pilotage de projets.",
    description:
      "Un atelier intensif orienté cas pratiques pour structurer son temps, animer des réunions efficaces, fiabiliser la coordination transversale et livrer ses projets dans les délais.",
    objectives: [
      "Hiérarchiser les priorités et éliminer les sources de perte de temps",
      "Utiliser des tableaux de bord simples de suivi de projet",
      "Renforcer la communication écrite et orale en contexte professionnel",
    ],
    target_audience: "Cadres, chefs de projet, assistants de direction, collaborateurs",
    duration: "2 jours (14h)",
    format: "hybride",
    next_date: "Session mensuelle",
    location: "Dakar / Distanciel",
    financing_eligible: "Éligible 3FPT / ONFP",
    price_label: "Sur devis",
    image_url: "/images/formations/master-management-de-projet.jpg",
    brochure_url: null,
    is_featured: false,
    is_active: true,
    order_index: 5,
    created_at: "2026-10-01T09:00:00.000Z",
    updated_at: "2026-10-01T09:00:00.000Z",
  },
  {
    id: "irc-prog-06",
    title: "Passation des Marchés Publics, Conformité & Contrôle Interne",
    slug: "marches-publics-conformite-controle-interne",
    type: "seminaire",
    domain: "conformite_sectoriel",
    short_summary:
      "Sécurisez vos procédures réglementaires, maîtrisez le cadre de passation des marchés et renforcez la conformité interne.",
    description:
      "Séminaire sectoriel animé par des praticiens pour maîtriser les procédures de passation et d'exécution des marchés publics, prévenir les risques juridiques et déployer un dispositif de contrôle interne robuste.",
    objectives: [
      "Maîtriser les étapes réglementaires de passation et d'exécution des marchés",
      "Identifier les zones de risques et instaurer des contrôles préventifs",
      "Sécuriser la documentation et la conformité lors des audits",
    ],
    target_audience: "Administrations, établissements publics, juristes, auditeurs, DAF",
    duration: "3 jours (21h)",
    format: "presentiel",
    next_date: "Calendrier ouvert · Dakar",
    location: "Dakar (Point E) / Régions",
    financing_eligible: "Éligible 3FPT / ONFP",
    price_label: "Sur devis",
    image_url: "/images/formations/card-juridique.jpg",
    brochure_url: null,
    is_featured: false,
    is_active: true,
    order_index: 6,
    created_at: "2026-10-01T09:00:00.000Z",
    updated_at: "2026-10-01T09:00:00.000Z",
  },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

// =========================================================================
// PROGRAMMES, FORMATIONS & SÉMINAIRES IRC
// =========================================================================

export async function getAllIrcProgramsAdmin(): Promise<IrcProgram[]> {
  const store = readCmsStore();
  const fallback =
    store.irc_programs && store.irc_programs.length > 0
      ? store.irc_programs
      : DEFAULT_IRC_PROGRAMS;
  const list = await getSiteSettingJson<IrcProgram[]>(
    IRC_PROGRAMS_KEY,
    fallback
  );
  return [...list].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
}

export async function getActiveIrcPrograms(): Promise<IrcProgram[]> {
  const all = await getAllIrcProgramsAdmin();
  return all
    .filter((p) => p.is_active !== false)
    .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
}

export async function saveIrcProgram(
  input: Partial<IrcProgram> & { id?: string }
): Promise<IrcProgram> {
  const store = readCmsStore();
  const currentList = await getAllIrcProgramsAdmin();
  const now = new Date().toISOString();

  const index = input.id
    ? currentList.findIndex((p) => p.id === input.id)
    : -1;

  let saved: IrcProgram;
  if (index !== -1) {
    const existing = currentList[index];
    const nextTitle = input.title ?? existing.title;
    saved = {
      ...existing,
      ...input,
      id: existing.id,
      title: nextTitle,
      slug: input.slug?.trim() || existing.slug || slugify(nextTitle),
      objectives: Array.isArray(input.objectives)
        ? input.objectives.filter(Boolean)
        : existing.objectives,
      updated_at: now,
    };
    currentList[index] = saved;
  } else {
    const title = (input.title || "Nouvelle formation IRC").trim();
    const id = input.id || `irc-prog-${crypto.randomUUID().slice(0, 8)}`;
    saved = {
      id,
      title,
      slug: input.slug?.trim() || slugify(title) || id,
      type: input.type || "formation_inter",
      domain: input.domain || "management_leadership",
      short_summary: input.short_summary || "",
      description: input.description || "",
      objectives: Array.isArray(input.objectives)
        ? input.objectives.filter(Boolean)
        : [],
      target_audience: input.target_audience || "Entreprises, cadres et organisations",
      duration: input.duration || "2 jours (14h)",
      format: input.format || "presentiel",
      next_date: input.next_date ?? null,
      location: input.location ?? "Dakar / Intra-entreprise",
      financing_eligible: input.financing_eligible ?? "Éligible 3FPT / ONFP",
      price_label: input.price_label ?? "Sur devis",
      image_url: input.image_url ?? null,
      brochure_url: input.brochure_url ?? null,
      is_featured: input.is_featured ?? false,
      is_active: input.is_active ?? true,
      order_index: input.order_index ?? currentList.length + 1,
      created_at: now,
      updated_at: now,
    };
    currentList.push(saved);
  }

  store.irc_programs = currentList;
  writeCmsStore(store);
  await setSiteSettingJson(
    IRC_PROGRAMS_KEY,
    currentList,
    "Catalogue des formations, séminaires et ateliers de l'IRC"
  );

  return saved;
}

export async function deleteIrcProgram(id: string): Promise<boolean> {
  const store = readCmsStore();
  const currentList = await getAllIrcProgramsAdmin();
  const filtered = currentList.filter((p) => p.id !== id);
  if (filtered.length === currentList.length) return false;

  store.irc_programs = filtered;
  writeCmsStore(store);
  await setSiteSettingJson(
    IRC_PROGRAMS_KEY,
    filtered,
    "Catalogue des formations, séminaires et ateliers de l'IRC"
  );
  return true;
}

// =========================================================================
// DEMANDES D'OFFRES, PLANS DE FORMATION & INSCRIPTIONS IRC
// =========================================================================

export async function getAllIrcRequestsAdmin(): Promise<IrcRequest[]> {
  const store = readCmsStore();
  const fallback = store.irc_requests ?? [];
  const list = await getSiteSettingJson<IrcRequest[]>(
    IRC_REQUESTS_KEY,
    fallback
  );
  return [...list].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function createIrcRequest(
  input: Omit<IrcRequest, "id" | "status" | "created_at" | "updated_at">
): Promise<IrcRequest> {
  const store = readCmsStore();
  const currentList = await getAllIrcRequestsAdmin();
  const now = new Date().toISOString();

  const created: IrcRequest = {
    id: `irc-req-${crypto.randomUUID().slice(0, 8)}`,
    request_type: input.request_type || "demande_offre",
    program_id: input.program_id ?? null,
    program_title: input.program_title ?? null,
    organization_name: input.organization_name.trim(),
    contact_name: input.contact_name.trim(),
    contact_role: input.contact_role?.trim() || null,
    email: input.email.trim(),
    phone: input.phone.trim(),
    participants_count: input.participants_count?.trim() || null,
    financing_interest: input.financing_interest?.trim() || null,
    message: input.message.trim(),
    status: "nouveau",
    admin_notes: null,
    created_at: now,
    updated_at: now,
  };

  const nextList = [created, ...currentList];
  store.irc_requests = nextList;
  writeCmsStore(store);
  await setSiteSettingJson(
    IRC_REQUESTS_KEY,
    nextList,
    "Demandes d'offres, accompagnements plans de formation et inscriptions IRC"
  );

  return created;
}

export async function updateIrcRequest(
  id: string,
  patch: { status?: IrcRequestStatus; admin_notes?: string | null }
): Promise<IrcRequest | null> {
  const store = readCmsStore();
  const currentList = await getAllIrcRequestsAdmin();
  const index = currentList.findIndex((r) => r.id === id);
  if (index === -1) return null;

  const updated: IrcRequest = {
    ...currentList[index],
    status: patch.status ?? currentList[index].status,
    admin_notes:
      patch.admin_notes !== undefined
        ? patch.admin_notes
        : currentList[index].admin_notes,
    updated_at: new Date().toISOString(),
  };

  currentList[index] = updated;
  store.irc_requests = currentList;
  writeCmsStore(store);
  await setSiteSettingJson(
    IRC_REQUESTS_KEY,
    currentList,
    "Demandes d'offres, accompagnements plans de formation et inscriptions IRC"
  );

  return updated;
}

export async function deleteIrcRequest(id: string): Promise<boolean> {
  const store = readCmsStore();
  const currentList = await getAllIrcRequestsAdmin();
  const filtered = currentList.filter((r) => r.id !== id);
  if (filtered.length === currentList.length) return false;

  store.irc_requests = filtered;
  writeCmsStore(store);
  await setSiteSettingJson(
    IRC_REQUESTS_KEY,
    filtered,
    "Demandes d'offres, accompagnements plans de formation et inscriptions IRC"
  );
  return true;
}

// =========================================================================
// PARAMÈTRES INSTITUTIONNELS IRC
// =========================================================================

export async function getIrcSettings(): Promise<IrcSettings> {
  const store = readCmsStore();
  const fallback = store.irc_settings || DEFAULT_IRC_SETTINGS;
  return getSiteSettingJson<IrcSettings>(IRC_SETTINGS_KEY, fallback);
}

export async function saveIrcSettings(
  input: Partial<IrcSettings>
): Promise<IrcSettings> {
  const store = readCmsStore();
  const current = await getIrcSettings();
  const merged: IrcSettings = {
    ...current,
    ...input,
    stats:
      Array.isArray(input.stats) && input.stats.length > 0
        ? input.stats
        : current.stats,
  };

  store.irc_settings = merged;
  writeCmsStore(store);
  await setSiteSettingJson(
    IRC_SETTINGS_KEY,
    merged,
    "Paramètres institutionnels et coordonnées de l'IRC"
  );

  return merged;
}
