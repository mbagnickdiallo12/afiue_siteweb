import {
  IrcDomainKey,
  IrcProgramFormat,
  IrcProgramType,
  IrcRequestStatus,
  IrcRequestType,
} from "@/types/database";

export const IRC_PROGRAM_TYPES: Record<
  IrcProgramType,
  { label: string; shortLabel: string; adminBadgeClass: string }
> = {
  formation_inter: {
    label: "Formation Inter-entreprises",
    shortLabel: "Inter-entreprises",
    adminBadgeClass: "bg-afi-navy text-white",
  },
  formation_intra: {
    label: "Formation Intra / Sur-mesure",
    shortLabel: "Intra / Sur-mesure",
    adminBadgeClass: "bg-blue-600 text-white",
  },
  seminaire: {
    label: "Séminaire Opérationnel",
    shortLabel: "Séminaire",
    adminBadgeClass: "bg-afi-red text-white",
  },
  atelier: {
    label: "Atelier Pratique",
    shortLabel: "Atelier",
    adminBadgeClass: "bg-amber-600 text-white",
  },
  plan_formation: {
    label: "Plan de Formation",
    shortLabel: "Plan de formation",
    adminBadgeClass: "bg-emerald-600 text-white",
  },
};

export const IRC_DOMAINS: Record<
  IrcDomainKey,
  { label: string; shortLabel: string; description: string }
> = {
  management_leadership: {
    label: "Management et leadership",
    shortLabel: "Management & Leadership",
    description:
      "Pilotage d'équipes, prise de décision stratégique, conduite du changement et leadership opérationnel.",
  },
  rh_competences: {
    label: "Développement des compétences et RH",
    shortLabel: "Compétences & RH",
    description:
      "Ingénierie de formation, gestion des talents, GPEC, évaluation de la performance et dialogue social.",
  },
  commercial_client: {
    label: "Techniques commerciales et relation client",
    shortLabel: "Commercial & Client",
    description:
      "Négociation B2B, développement commercial, fidélisation, expérience client et pilotage des ventes.",
  },
  efficacite_pro: {
    label: "Efficacité professionnelle",
    shortLabel: "Efficacité Pro",
    description:
      "Gestion du temps et des priorités, communication d'impact, bureautique avancée et gestion de projet.",
  },
  conformite_sectoriel: {
    label: "Conformité et thématiques sectorielles",
    shortLabel: "Conformité & Sectoriel",
    description:
      "Gouvernance, marchés publics, audit interne, fiscalité, réglementation OHADA et normes QHSE.",
  },
  plan_formation: {
    label: "Élaboration et pilotage de plans de formation",
    shortLabel: "Plans de Formation",
    description:
      "Diagnostic des besoins, budgétisation, dossiers de financement 3FPT & ONFP, suivi et évaluation d'impact.",
  },
};

export const IRC_FORMATS: Record<IrcProgramFormat, string> = {
  presentiel: "Présentiel",
  distanciel: "Distanciel",
  hybride: "Hybride",
};

export const IRC_DOMAIN_DEFAULT_IMAGES: Record<IrcDomainKey, string> = {
  management_leadership:
    "/images/formations/master-strategie-manageriale-a-linternationale.jpg",
  rh_competences:
    "/images/formations/master-management-des-ressources-humaines.jpg",
  commercial_client: "/images/formations/card-marketing.jpg",
  efficacite_pro: "/images/formations/master-management-de-projet.jpg",
  conformite_sectoriel: "/images/formations/card-juridique.jpg",
  plan_formation: "/images/formations/card-rh.jpg",
};

export const IRC_REQUEST_TYPES: Record<
  IrcRequestType,
  { label: string; adminBadgeClass: string }
> = {
  demande_offre: {
    label: "Demande d'offre — Renforcement de capacités",
    adminBadgeClass: "bg-afi-navy text-white",
  },
  accompagnement_plan: {
    label: "Accompagnement — Plan de formation",
    adminBadgeClass: "bg-emerald-600 text-white",
  },
  inscription_session: {
    label: "Inscription à une session / séminaire",
    adminBadgeClass: "bg-afi-red text-white",
  },
  contact_general: {
    label: "Contact général IRC",
    adminBadgeClass: "bg-slate-800 text-white",
  },
};

export const IRC_REQUEST_STATUSES: Record<
  IrcRequestStatus,
  { label: string; adminBadgeClass: string }
> = {
  nouveau: { label: "Nouveau", adminBadgeClass: "bg-afi-red text-white" },
  en_cours: { label: "En cours", adminBadgeClass: "bg-amber-600 text-white" },
  traite: { label: "Traité", adminBadgeClass: "bg-emerald-600 text-white" },
  archive: { label: "Archivé", adminBadgeClass: "bg-slate-800 text-white" },
};
