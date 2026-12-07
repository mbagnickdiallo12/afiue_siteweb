import { Metadata } from "next";
import {
  getActiveIrcPrograms,
  getIrcSettings,
} from "@/lib/services/irc.service";
import { IrcView } from "@/components/irc/IrcView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "IRC — Institut International de Renforcement de Capacités | AFI-L'UE",
  description:
    "IRC — Institut International de Renforcement de Capacités. Formations sur-mesure, séminaires opérationnels et assistance à la mise en place de plans de formation pour les entreprises et les administrations.",
  keywords: [
    "renforcement de capacités",
    "plan de formation",
    "formation continue entreprises",
    "formation professionnelle Sénégal",
    "formation Dakar",
    "accompagnement plan de formation",
    "séminaires et ateliers entreprises",
    "3FPT",
    "ONFP",
    "IRC",
  ],
};

export default async function IrcPage() {
  const [programs, settings] = await Promise.all([
    getActiveIrcPrograms(),
    getIrcSettings(),
  ]);

  return <IrcView programs={programs} settings={settings} />;
}
