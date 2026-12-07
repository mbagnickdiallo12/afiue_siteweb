import { NextResponse } from "next/server";
import { getActiveIrcPrograms, getIrcSettings } from "@/lib/services/irc.service";

export async function GET() {
  try {
    const [programs, settings] = await Promise.all([
      getActiveIrcPrograms(),
      getIrcSettings(),
    ]);
    return NextResponse.json({ success: true, data: { programs, settings } });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors du chargement du catalogue IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
