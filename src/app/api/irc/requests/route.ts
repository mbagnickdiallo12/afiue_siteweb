import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createIrcRequest } from "@/lib/services/irc.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const organization_name = String(body.organization_name || "").trim();
    const contact_name = String(body.contact_name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const message = String(body.message || "").trim();

    if (!organization_name || !contact_name || !email || !phone) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Veuillez renseigner l'organisation, le nom du contact, l'e-mail et le téléphone.",
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: "Adresse e-mail invalide." },
        { status: 400 }
      );
    }

    const saved = await createIrcRequest({
      request_type: body.request_type || "demande_offre",
      program_id: body.program_id || null,
      program_title: body.program_title || null,
      organization_name,
      contact_name,
      contact_role: body.contact_role || null,
      email,
      phone,
      participants_count: body.participants_count || null,
      financing_interest: body.financing_interest || null,
      message: message || "Demande transmise via le portail IRC.",
    });

    revalidatePath("/admin/irc");
    revalidatePath("/admin");

    return NextResponse.json({
      success: true,
      data: saved,
      message: "Merci. Votre demande a bien été reçue. Nous vous recontactons rapidement.",
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de l'envoi de la demande";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
