import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getIrcSettings, saveIrcSettings } from "@/lib/services/irc.service";

export async function GET() {
  try {
    const settings = await getIrcSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors du chargement des paramètres IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const saved = await saveIrcSettings(body);
    revalidatePath("/executive-education/irc");
    revalidatePath("/admin/irc");
    return NextResponse.json({ success: true, data: saved });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la sauvegarde des paramètres IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
