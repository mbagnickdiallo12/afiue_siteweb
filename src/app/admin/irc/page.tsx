import {
  getAllIrcProgramsAdmin,
  getAllIrcRequestsAdmin,
  getIrcSettings,
} from "@/lib/services/irc.service";
import { IrcAdminManager } from "@/components/admin/IrcAdminManager";

export const dynamic = "force-dynamic";

export default async function AdminIrcPage() {
  const [programs, requests, settings] = await Promise.all([
    getAllIrcProgramsAdmin(),
    getAllIrcRequestsAdmin(),
    getIrcSettings(),
  ]);

  return (
    <IrcAdminManager
      initialPrograms={programs}
      initialRequests={requests}
      initialSettings={settings}
    />
  );
}
