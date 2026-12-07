"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronRight,
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  BriefcaseBusiness,
  ClipboardList,
  MapPin,
  Building2,
  Users,
  Landmark,
  ShieldCheck,
  Sparkles,
  Phone,
  Mail,
  Send,
  X,
  TrendingUp,
  Handshake,
  Compass,
  Scale,
  Layers,
} from "lucide-react";
import {
  IrcDomainKey,
  IrcProgram,
  IrcProgramType,
  IrcRequestType,
  IrcSettings,
} from "@/types/database";
import {
  IRC_DOMAINS,
  IRC_DOMAIN_DEFAULT_IMAGES,
  IRC_FORMATS,
  IRC_PROGRAM_TYPES,
} from "@/lib/data/irc-constants";
import { DotPattern } from "@/components/ui/dot-pattern";

interface IrcViewProps {
  programs: IrcProgram[];
  settings: IrcSettings;
}

const DOMAIN_ICONS: Record<
  IrcDomainKey,
  React.ComponentType<{ className?: string }>
> = {
  management_leadership: Compass,
  rh_competences: Users,
  commercial_client: TrendingUp,
  efficacite_pro: Sparkles,
  conformite_sectoriel: Scale,
  plan_formation: ClipboardList,
};

export function IrcView({ programs, settings }: IrcViewProps) {
  const [selectedType, setSelectedType] = useState<IrcProgramType | "all">("all");
  const [selectedDomain, setSelectedDomain] = useState<IrcDomainKey | "all">("all");
  const [detailProgram, setDetailProgram] = useState<IrcProgram | null>(null);
  const [activePublicIndex, setActivePublicIndex] = useState(0);
  const [activeEngagementIndex, setActiveEngagementIndex] = useState(0);

  // Form state
  const [requestType, setRequestType] = useState<IrcRequestType>("demande_offre");
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [organizationName, setOrganizationName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [participantsCount, setParticipantsCount] = useState("");
  const [financingInterest, setFinancingInterest] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const filteredPrograms = useMemo(() => {
    return programs.filter((prog) => {
      const matchType = selectedType === "all" || prog.type === selectedType;
      const matchDomain =
        selectedDomain === "all" || prog.domain === selectedDomain;
      return matchType && matchDomain;
    });
  }, [programs, selectedType, selectedDomain]);

  const scrollToForm = (
    type: IrcRequestType,
    program?: IrcProgram
  ) => {
    setRequestType(type);
    if (program) {
      setSelectedProgramId(program.id);
    } else if (type !== "inscription_session") {
      setSelectedProgramId("");
    }
    setSubmitSuccess(null);
    setSubmitError(null);
    const el = document.getElementById("demande-irc");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    const linkedProgram = programs.find((p) => p.id === selectedProgramId);

    try {
      const res = await fetch("/api/irc/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_type: requestType,
          program_id: linkedProgram?.id || null,
          program_title: linkedProgram?.title || null,
          organization_name: organizationName,
          contact_name: contactName,
          contact_role: contactRole,
          email,
          phone,
          participants_count: participantsCount,
          financing_interest: financingInterest,
          message,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setSubmitError(json.error || "Une erreur est survenue lors de l'envoi.");
      } else {
        setSubmitSuccess(
          json.message ||
            "Merci. Votre demande a bien été reçue. Nous vous recontactons rapidement."
        );
        setOrganizationName("");
        setContactName("");
        setContactRole("");
        setEmail("");
        setPhone("");
        setParticipantsCount("");
        setMessage("");
      }
    } catch {
      setSubmitError("Impossible de contacter le serveur. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  const engagements = [
    {
      number: "01",
      tag: "Diagnostic & Sur-mesure",
      title: "Écoute & Co-construction",
      description:
        "Écouter en profondeur le vrai besoin de votre organisation et co-construire une solution originale et adaptée, plutôt qu'une offre standard.",
      image: "/images/executive/executive-leadership-session.jpg",
      caption: "Cadrage stratégique et diagnostic précis des besoins",
    },
    {
      number: "02",
      tag: "Rigueur Opérationnelle",
      title: "Exigence & Exécution",
      description:
        "Viser une exécution impeccable à tous les niveaux. Ne rien laisser au hasard et tenir nos engagements avec des intervenants praticiens.",
      image: "/images/entreprises/incubateur-workspace.jpg",
      caption: "Animation terrain orientée cas pratiques et résultats",
    },
    {
      number: "03",
      tag: "Confiance & Impact",
      title: "Transparence & Sérénité",
      description:
        "Apporter transparence, clarté et sérénité à chaque étape, du montage des financements 3FPT / ONFP jusqu'au suivi post-formation.",
      image: "/images/executive/executive-meeting.jpg",
      caption: "Pilotage clair et évaluation mesurable des acquis",
    },
  ];

  const publics = [
    {
      icon: Building2,
      dotColor: "bg-afi-red",
      title: "Directions Générales & DRH",
      desc: "Pilotage de la performance et développement durable des équipes.",
      image: "/images/executive/executive-leadership-session.jpg",
      kpiValue: "100%",
      kpiLabel: "Programmes alignés sur vos enjeux stratégiques",
      kpiBg: "bg-[#191D38] text-white",
    },
    {
      icon: Users,
      dotColor: "bg-[#191D38]",
      title: "Responsables Formation",
      desc: "Ingénierie, planification et évaluation des actions de formation.",
      image: "/images/formations/card-rh.jpg",
      kpiValue: "3FPT & ONFP",
      kpiLabel: "Appui complet au montage de vos financements",
      kpiBg: "bg-afi-red text-white",
    },
    {
      icon: Landmark,
      dotColor: "bg-emerald-600",
      title: "Administrations & Public",
      desc: "Modernisation des compétences et conformité des établissements publics.",
      image: "/images/formations/card-juridique.jpg",
      kpiValue: "+30 ans",
      kpiLabel: "D'ancrage académique et institutionnel AFI-L'UE",
      kpiBg: "bg-emerald-600 text-white",
    },
    {
      icon: Layers,
      dotColor: "bg-amber-600",
      title: "Organisations & Institutions",
      desc: "Structuration complète et pilotage annuel des plans de formation.",
      image: "/images/entreprises/incubateur-workspace.jpg",
      kpiValue: "24–48h",
      kpiLabel: "Pour un premier cadrage dédié avec nos experts",
      kpiBg: "bg-[#191D38] text-white",
    },
  ];

  const activePublic = publics[activePublicIndex] || publics[0];
  const activeEngagement = engagements[activeEngagementIndex] || engagements[0];

  const focusCatalogByDomain = (domainKey: IrcDomainKey) => {
    setSelectedDomain(domainKey);
    setSelectedType("all");
    const el = document.getElementById("catalogue");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 selection:bg-afi-red selection:text-white">
      {/* =========================================================================
          1. HERO INSTITUTIONNEL IRC (Dark Editorial, Charte AFI-L'UE)
          ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B0F19] via-[#121A38] to-[#1B2754] text-white pt-32 sm:pt-40 pb-16 sm:pb-20">
        <div className="absolute -top-24 right-1/4 w-[600px] h-[600px] rounded-full bg-[#1E2E6B]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-12 w-[500px] h-[500px] rounded-full bg-[#182559]/20 blur-3xl pointer-events-none" />

        <DotPattern
          cx={1}
          cy={1}
          cr={1}
          className="fill-white/15 [mask-image:radial-gradient(650px_circle_at_center,white,transparent)]"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
          {/* Breadcrumb */}
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Link href="/" className="hover:text-white transition-colors">
              Accueil
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <Link
              href="/executive-education"
              className="hover:text-white transition-colors"
            >
              Executive Education
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-afi-red">IRC</span>
          </div>

          <div className="max-w-4xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-afi-red">
              Institut International de Renforcement de Capacités
            </p>
            <h1 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.08]">
              {settings.tagline}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base lg:text-lg font-light leading-relaxed max-w-3xl">
              {settings.intro_text}
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#services"
              className="inline-flex items-center justify-between gap-3.5 pl-6 pr-1.5 py-1.5 rounded-full bg-afi-red hover:bg-red-700 text-white text-xs sm:text-sm font-bold tracking-wide transition-all shadow-lg active:scale-95 group"
            >
              <span>Découvrir nos services</span>
              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white text-afi-red flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </a>

            <button
              type="button"
              onClick={() => scrollToForm("demande_offre")}
              className="inline-flex items-center justify-between gap-3.5 pl-6 pr-1.5 py-1.5 rounded-full bg-white hover:bg-slate-50 text-slate-900 text-xs sm:text-sm font-semibold tracking-wide shadow-md transition-all group"
            >
              <span>Nous contacter</span>
              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#191D38] group-hover:bg-afi-red text-white flex items-center justify-center shrink-0 transition-colors">
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </button>
          </div>

          {/* Key Indicators Strip */}
          <div className="pt-10 border-t border-white/10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {settings.stats.map((stat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="font-heading font-black text-2xl sm:text-3xl text-white tracking-tight whitespace-nowrap">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-400 font-medium">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. LES DEUX PÔLES D'EXPERTISE (SERVICES IRC)
          ========================================================================= */}
      <section
        id="services"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12"
      >
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-afi-red">
            Nos Pôles d&apos;Expertise
          </span>
          <h2 className="font-heading font-black text-2xl sm:text-4xl text-slate-900 tracking-tight">
            Deux services complémentaires orientés résultats
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Une approche opérationnelle, centrée sur les besoins réels des entreprises, administrations et organisations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Service 1 : Renforcement de capacités */}
          <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-7">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <BriefcaseBusiness className="w-7 h-7 text-afi-red" />
                <span className="font-mono text-xs font-bold text-slate-400">
                  SERVICE 01
                </span>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-heading font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                  Renforcement de capacités
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Nous concevons et réalisons des formations inter-entreprises et intra-entreprises. Chaque parcours part d&apos;un diagnostic des besoins et se traduit par des sessions opérationnelles, avec évaluation et suivi.
                </p>
              </div>

              <ul className="space-y-2.5 pt-2">
                {[
                  "Formations inter-entreprises (calendrier ouvert)",
                  "Formations intra-entreprises et programmes sur-mesure",
                  "Ateliers et séminaires opérationnels (cas pratiques)",
                  "Montée en compétences mesurable et suivi post-session",
                ].map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-afi-red shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => scrollToForm("demande_offre")}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 hover:text-afi-red transition-colors group"
              >
                <span>Demander une offre</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          {/* Service 2 : Assistance à la mise en place d'un plan de formation */}
          <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-7">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <ClipboardList className="w-7 h-7 text-[#191D38]" />
                <span className="font-mono text-xs font-bold text-slate-400">
                  SERVICE 02
                </span>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-heading font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                  Assistance à la mise en place d&apos;un plan de formation
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Un accompagnement méthodologique et stratégique pour bâtir un plan de formation cohérent, réaliste et finançable, parfaitement aligné sur les priorités de votre organisation.
                </p>
              </div>

              <ul className="space-y-2.5 pt-2">
                {[
                  "Diagnostic des besoins en compétences & priorisation",
                  "Élaboration, rédaction et budgétisation du plan de formation",
                  "Appui à la mobilisation des financements (3FPT, ONFP)",
                  "Suivi opérationnel et évaluation de l'impact du plan",
                ].map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#191D38] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => scrollToForm("accompagnement_plan")}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 hover:text-afi-red transition-colors group"
              >
                <span>Demander un accompagnement</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. CATALOGUE DYNAMIQUE : FORMATIONS, SÉMINAIRES & ATELIERS
          ========================================================================= */}
      <section
        id="catalogue"
        className="bg-white border-y border-slate-200/80 py-16 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-afi-red">
                Catalogue IRC
              </span>
              <h2 className="font-heading font-black text-2xl sm:text-4xl text-slate-900 tracking-tight">
                Formations, Séminaires &amp; Ateliers
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Des programmes conçus pour répondre aux besoins concrets des entreprises et des administrations, en inter-entreprises ou en intra sur-mesure.
              </p>
            </div>

            {/* Domain Select */}
            <div className="flex items-center gap-3">
              <select
                value={selectedDomain}
                onChange={(e) =>
                  setSelectedDomain(e.target.value as IrcDomainKey | "all")
                }
                aria-label="Filtrer par domaine"
                className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#191D38]"
              >
                <option value="all">Tous les domaines d&apos;expertise</option>
                {(Object.keys(IRC_DOMAINS) as IrcDomainKey[]).map((key) => (
                  <option key={key} value={key}>
                    {IRC_DOMAINS[key].shortLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Type filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedType("all")}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                selectedType === "all"
                  ? "bg-[#191D38] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Tout le catalogue ({programs.length})
            </button>
            {(Object.keys(IRC_PROGRAM_TYPES) as IrcProgramType[]).map((key) => {
              const count = programs.filter((p) => p.type === key).length;
              if (count === 0) return null;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedType(key)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    selectedType === key
                      ? "bg-afi-red text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {IRC_PROGRAM_TYPES[key].shortLabel} ({count})
                </button>
              );
            })}
          </div>

          {/* Programs Grid */}
          {filteredPrograms.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 p-10 text-center space-y-3 bg-slate-50">
              <p className="text-sm font-semibold text-slate-700">
                Aucune session ne correspond à ce filtre actuellement.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedType("all");
                  setSelectedDomain("all");
                }}
                className="text-xs font-bold text-afi-red hover:underline"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPrograms.map((program) => {
                const imageUrl =
                  program.image_url ||
                  IRC_DOMAIN_DEFAULT_IMAGES[program.domain] ||
                  "/images/formations/card-rh.jpg";
                return (
                  <article
                    key={program.id}
                    className="group bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200/80 hover:border-slate-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full"
                  >
                    <div className="flex-1 flex flex-col">
                      {/* Image de couverture épurée (style FormationCard) */}
                      <div className="relative w-full aspect-[16/10] rounded-lg overflow-hidden bg-slate-900 shrink-0">
                        <Image
                          src={imageUrl}
                          alt={program.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/80 via-[#191D38]/25 to-transparent pointer-events-none" />
                        <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#0B0F19] text-white text-[10px] font-bold tracking-wider uppercase">
                          {IRC_PROGRAM_TYPES[program.type]?.shortLabel ||
                            program.type}
                        </div>
                      </div>

                      {/* Infos principales simples */}
                      <div className="pt-4 px-1 flex-1 flex flex-col">
                        <h3 className="font-heading font-black text-base sm:text-lg text-slate-900 group-hover:text-afi-red transition-colors line-clamp-2 leading-snug mb-2">
                          <button
                            type="button"
                            onClick={() => setDetailProgram(program)}
                            className="text-left"
                          >
                            {program.title}
                          </button>
                        </h3>

                        <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mb-2.5 overflow-hidden">
                          <span className="text-slate-700 font-semibold shrink-0">
                            {program.duration}
                          </span>
                          <span className="text-slate-300 shrink-0">•</span>
                          <span className="truncate">
                            {IRC_FORMATS[program.format]}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                          {program.short_summary}
                        </p>
                      </div>
                    </div>

                    {/* Pied de carte aligné sur FormationCard */}
                    <div className="pt-3.5 px-1 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => setDetailProgram(program)}
                        className="text-xs font-semibold text-slate-600 hover:text-afi-red inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Détails</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          scrollToForm("inscription_session", program)
                        }
                        className="inline-flex items-center justify-between gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full bg-afi-red hover:bg-[#191D38] text-white text-xs font-bold tracking-wide transition-all group/btn"
                      >
                        <span>S&apos;inscrire</span>
                        <span className="w-7 h-7 rounded-full bg-white text-afi-red group-hover/btn:text-[#191D38] flex items-center justify-center shrink-0 transition-colors">
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          4. 6 DOMAINES D'EXPERTISE (Style Éditorial avec Vignette Photo)
          ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-20">
        <div className="space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-afi-red">
              Champs d&apos;Intervention
            </span>
            <h2 className="font-heading font-black text-2xl sm:text-4xl text-slate-900 tracking-tight">
              6 domaines d&apos;expertise prioritaires
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Des thématiques opérationnelles adaptées aux réalités des entreprises et des administrations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(Object.keys(IRC_DOMAINS) as IrcDomainKey[]).map((key, idx) => {
              const Icon = DOMAIN_ICONS[key];
              const domain = IRC_DOMAINS[key];
              const domainImg =
                IRC_DOMAIN_DEFAULT_IMAGES[key] || "/images/formations/card-rh.jpg";
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => focusCatalogByDomain(key)}
                  className="group text-left bg-white rounded-3xl p-6 border border-slate-200/80 hover:border-slate-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-6"
                >
                  {/* Haut : Icône + vignette photo arrondie */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <Icon className="w-5 h-5 text-afi-red group-hover:scale-110 transition-transform duration-300" />
                      <span className="font-mono text-[11px] font-bold text-slate-400">
                        0{idx + 1}
                      </span>
                    </div>

                    <div className="relative w-32 sm:w-36 h-20 sm:h-24 rounded-2xl overflow-hidden bg-slate-900 shrink-0 shadow-xs">
                      <Image
                        src={domainImg}
                        alt={domain.label}
                        fill
                        sizes="160px"
                        className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    </div>
                  </div>

                  {/* Bas : Titre + description + flèche */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading font-bold text-base sm:text-lg text-slate-900 group-hover:text-afi-red transition-colors leading-snug">
                        {domain.label}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-afi-red shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {domain.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            4B. PUBLICS PRIORITAIRES (Layout Dynamique 2 Colonnes avec Photo & KPI)
            ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4">
          {/* Colonne gauche : Titre + 4 cartes-pilules interactives */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-widest text-afi-red">
                Publics Prioritaires
              </span>
              <h3 className="font-heading font-black text-2xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
                Un partenaire dédié à chaque organisation.
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sélectionnez votre profil pour découvrir comment l&apos;IRC accompagne concrètement vos équipes.
              </p>
            </div>

            <div className="space-y-3">
              {publics.map((item, idx) => {
                const isActive = idx === activePublicIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePublicIndex(idx)}
                    onMouseEnter={() => setActivePublicIndex(idx)}
                    className={`w-full text-left flex items-center gap-4 px-5 py-4 rounded-2xl sm:rounded-full border transition-all duration-200 ${
                      isActive
                        ? "bg-white border-[#191D38] shadow-md translate-x-1"
                        : "bg-white border-slate-200/80 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full shrink-0 ${item.dotColor}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-heading font-bold text-sm sm:text-base text-slate-900">
                        {item.title}
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-all ${
                        isActive
                          ? "text-afi-red translate-x-0.5"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colonne droite : Grande photo éditoriale + Carte KPI flottante opaque */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[4/3.8] rounded-3xl overflow-hidden bg-slate-900 shadow-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePublic.title}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activePublic.image}
                    alt={activePublic.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/55 via-transparent to-transparent" />
                </motion.div>
              </AnimatePresence>

              {/* Légende discrète en bas à gauche */}
              <div className="absolute bottom-5 left-5 right-48 sm:right-56 z-10">
                <p className="text-xs font-bold uppercase tracking-wider text-white">
                  {activePublic.title}
                </p>
              </div>
            </div>

            {/* Carte KPI flottante 100% opaque (style WellBridge) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`kpi-${activePublic.title}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className={`absolute bottom-5 right-4 sm:-right-4 z-20 rounded-2xl p-5 shadow-2xl max-w-[210px] sm:max-w-[230px] ${activePublic.kpiBg}`}
              >
                <div className="font-heading font-black text-2xl sm:text-3xl tracking-tight leading-none">
                  {activePublic.kpiValue}
                </div>
                <p className="text-[11px] sm:text-xs font-medium opacity-90 mt-2 leading-snug">
                  {activePublic.kpiLabel}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. MISSION, VISION & 3 ENGAGEMENTS INTERACTIFS (Style Meridian Steps)
          ========================================================================= */}
      <section className="bg-white border-y border-slate-200/80 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* En-tête centré Mission & Vision */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-afi-red">
              Mission, Vision &amp; Engagements
            </span>
            <h2 className="font-heading font-black text-2xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
              Trois engagements pour transformer vos compétences en résultats.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Accompagner durablement les organisations par des formations adaptées et un appui structuré à l&apos;élaboration et au pilotage de leurs plans de formation.
            </p>
          </div>

          {/* 2 colonnes : Photo éditoriale à gauche + 01/02/03 interactifs à droite */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Gauche : Visuel vivant synchronisé avec l'étape */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3.6] rounded-3xl overflow-hidden bg-slate-900 shadow-lg">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeEngagement.number}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={activeEngagement.image}
                      alt={activeEngagement.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/80 via-transparent to-transparent" />
                  </motion.div>
                </AnimatePresence>

                <div className="absolute bottom-4 left-4 right-4 z-10 bg-[#191D38] text-white rounded-2xl px-4 py-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-afi-red">
                    {activeEngagement.tag}
                  </div>
                  <p className="text-xs font-semibold text-white mt-0.5">
                    {activeEngagement.caption}
                  </p>
                </div>
              </div>
            </div>

            {/* Droite : Étapes 01 / 02 / 03 interactives */}
            <div className="lg:col-span-7 space-y-4">
              {engagements.map((val, idx) => {
                const isActive = idx === activeEngagementIndex;
                return (
                  <button
                    key={val.number}
                    type="button"
                    onClick={() => setActiveEngagementIndex(idx)}
                    onMouseEnter={() => setActiveEngagementIndex(idx)}
                    className={`w-full text-left flex items-start gap-5 sm:gap-7 p-5 sm:p-6 rounded-2xl border transition-all duration-200 ${
                      isActive
                        ? "bg-slate-50 border-slate-300 shadow-sm"
                        : "bg-white border-transparent hover:border-slate-200"
                    }`}
                  >
                    <span
                      className={`font-heading font-black text-3xl sm:text-4xl leading-none shrink-0 transition-colors ${
                        isActive ? "text-afi-red" : "text-slate-300"
                      }`}
                    >
                      {val.number}
                    </span>
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {val.tag}
                      </span>
                      <h4 className="font-heading font-bold text-base sm:text-lg text-slate-900">
                        {val.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {val.description}
                      </p>
                    </div>
                  </button>
                );
              })}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollToForm("accompagnement_plan")}
                  className="inline-flex items-center justify-between gap-3.5 pl-6 pr-1.5 py-1.5 rounded-full bg-[#191D38] hover:bg-afi-red text-white text-xs sm:text-sm font-bold tracking-wide transition-colors group"
                >
                  <span>Parler de votre plan de formation</span>
                  <span className="w-8 h-8 rounded-full bg-white text-[#191D38] group-hover:text-afi-red flex items-center justify-center shrink-0 transition-colors">
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Partenaires & Dispositifs de financement */}
          <div className="pt-10 border-t border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500">
                <Handshake className="w-4 h-4 text-afi-red" />
                <span>Dispositifs de Financement &amp; Partenaires</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Nous articulons vos plans de formation avec les mécanismes de financement nationaux pour optimiser votre budget formation.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-8 sm:gap-10">
              <div className="flex flex-col">
                <span className="font-heading font-black text-2xl text-slate-900 tracking-tight">
                  3FPT
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Fonds de Financement
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-black text-2xl text-slate-900 tracking-tight">
                  ONFP
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Formation Professionnelle
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-black text-2xl text-[#191D38] tracking-tight">
                  AFI-L&apos;UE
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Excellence depuis 1993
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. FORMULAIRE DE DEMANDE D'OFFRE, PLAN DE FORMATION & INSCRIPTION
          ========================================================================= */}
      <section
        id="demande-irc"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Info avec visuel éditorial */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-afi-red">
                Parlons-en
              </span>
              <h2 className="font-heading font-black text-2xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
                Vous souhaitez renforcer les compétences de vos équipes ?
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Demandez une offre sur-mesure, un accompagnement pour votre plan de formation ou inscrivez vos collaborateurs à une prochaine session.
              </p>
            </div>

            {/* Carte photo éditoriale chaleureuse */}
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-slate-900 shadow-md">
              <Image
                src="/images/executive/executive-meeting.jpg"
                alt="Équipe IRC — Accompagnement entreprises et administrations"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 text-xs font-semibold text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Réponse dédiée sous 24 à 48h ouvrées par l&apos;équipe IRC</span>
              </div>
            </div>

            <div className="space-y-3 pt-1 text-sm text-slate-700">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-3 hover:text-afi-red transition-colors"
              >
                <Phone className="w-4 h-4 text-afi-red shrink-0" />
                <span className="font-mono font-semibold">{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-3 hover:text-afi-red transition-colors"
              >
                <Mail className="w-4 h-4 text-afi-red shrink-0" />
                <span>{settings.email}</span>
              </a>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-afi-red shrink-0 mt-1" />
                <span>{settings.address}</span>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
            {submitSuccess ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="font-heading font-bold text-xl text-slate-900">
                  Demande transmise
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {submitSuccess}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitSuccess(null)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191D38] text-white text-xs font-bold hover:bg-afi-red transition-colors"
                >
                  Envoyer une autre demande
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Motif selector */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    {
                      value: "demande_offre" as IrcRequestType,
                      label: "Offre Formation",
                    },
                    {
                      value: "accompagnement_plan" as IrcRequestType,
                      label: "Plan de Formation",
                    },
                    {
                      value: "inscription_session" as IrcRequestType,
                      label: "Inscription Session",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRequestType(opt.value)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        requestType === opt.value
                          ? "bg-[#191D38] text-white border-[#191D38]"
                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {requestType === "inscription_session" && (
                  <select
                    aria-label="Formation ou séminaire concerné"
                    value={selectedProgramId}
                    onChange={(e) => setSelectedProgramId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#191D38]"
                  >
                    <option value="">Formation / Séminaire concerné...</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({IRC_PROGRAM_TYPES[p.type]?.shortLabel})
                      </option>
                    ))}
                  </select>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    aria-label="Entreprise ou Organisation"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Entreprise / Organisation *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#191D38]"
                  />
                  <input
                    type="text"
                    required
                    aria-label="Nom et Prénom"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Nom & Prénom *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#191D38]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    aria-label="Fonction ou Poste"
                    value={contactRole}
                    onChange={(e) => setContactRole(e.target.value)}
                    placeholder="Fonction / Poste (ex: DRH, Responsable Formation)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#191D38]"
                  />
                  <input
                    type="tel"
                    required
                    aria-label="Téléphone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Téléphone *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#191D38]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <input
                    type="email"
                    required
                    aria-label="E-mail professionnel"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="E-mail professionnel *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#191D38]"
                  />
                  <input
                    type="text"
                    aria-label="Effectif estimé"
                    value={participantsCount}
                    onChange={(e) => setParticipantsCount(e.target.value)}
                    placeholder="Effectif estimé"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#191D38]"
                  />
                  <select
                    aria-label="Financement envisagé"
                    value={financingInterest}
                    onChange={(e) => setFinancingInterest(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#191D38] ${
                      financingInterest ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    <option value="">Financement envisagé</option>
                    <option value="3FPT">3FPT</option>
                    <option value="ONFP">ONFP</option>
                    <option value="Fonds propres">Fonds propres</option>
                    <option value="À définir ensemble">À définir ensemble</option>
                  </select>
                </div>

                <textarea
                  required
                  rows={4}
                  aria-label="Précisez votre besoin"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Précisez votre besoin * (thématiques, période, objectifs ou contexte de votre plan de formation...)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#191D38] resize-none"
                />

                {submitError && (
                  <p className="text-xs font-semibold text-afi-red">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-afi-red hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold tracking-wide transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting ? "Envoi en cours..." : "Transmettre ma demande"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================================
          MODALE DÉTAIL PROGRAMME
          ========================================================================= */}
      {detailProgram && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setDetailProgram(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-afi-red">
                  {IRC_PROGRAM_TYPES[detailProgram.type]?.label}
                </span>
                <h3 className="font-heading font-black text-xl sm:text-2xl text-slate-900">
                  {detailProgram.title}
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  {IRC_DOMAINS[detailProgram.domain]?.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailProgram(null)}
                className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {detailProgram.description || detailProgram.short_summary}
            </p>

            {detailProgram.objectives && detailProgram.objectives.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Objectifs opérationnels
                </h4>
                <ul className="space-y-2">
                  {detailProgram.objectives.map((obj, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-afi-red shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <div>
                <span className="font-bold text-slate-900">Public cible : </span>
                {detailProgram.target_audience}
              </div>
              <div>
                <span className="font-bold text-slate-900">Durée &amp; Format : </span>
                {detailProgram.duration} · {IRC_FORMATS[detailProgram.format]}
              </div>
              {detailProgram.next_date && (
                <div>
                  <span className="font-bold text-slate-900">Calendrier : </span>
                  {detailProgram.next_date}
                </div>
              )}
              {detailProgram.financing_eligible && (
                <div>
                  <span className="font-bold text-slate-900">Financement : </span>
                  {detailProgram.financing_eligible}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDetailProgram(null)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Fermer
              </button>
              <button
                type="button"
                onClick={() => {
                  const prog = detailProgram;
                  setDetailProgram(null);
                  scrollToForm("inscription_session", prog);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-afi-red hover:bg-red-700 text-white text-xs font-bold transition-colors"
              >
                <span>Demander cette session / S&apos;inscrire</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
