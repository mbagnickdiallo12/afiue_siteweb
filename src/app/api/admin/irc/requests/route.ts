import { NextResponse } from "next/server";
import { getAllIrcRequestsAdmin } from "@/lib/services/irc.service";

export async function GET() {
  try {
    const requests = await getAllIrcRequestsAdmin();
    return NextResponse.json({ success: true, data: requests });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la récupération des demandes IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
