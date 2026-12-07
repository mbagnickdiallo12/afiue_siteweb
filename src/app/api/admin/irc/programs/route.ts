import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getAllIrcProgramsAdmin,
  saveIrcProgram,
} from "@/lib/services/irc.service";

export async function GET() {
  try {
    const programs = await getAllIrcProgramsAdmin();
    return NextResponse.json({ success: true, data: programs });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la récupération des programmes IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json(
        { success: false, error: "L'intitulé de la formation ou du séminaire est obligatoire." },
        { status: 400 }
      );
    }

    const saved = await saveIrcProgram(body);
    revalidatePath("/executive-education/irc");
    revalidatePath("/admin/irc");
    revalidatePath("/admin");

    return NextResponse.json({ success: true, data: saved });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de l'enregistrement du programme IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
