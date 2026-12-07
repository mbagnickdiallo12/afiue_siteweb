import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { deleteIrcRequest, updateIrcRequest } from "@/lib/services/irc.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateIrcRequest(id, {
      status: body.status,
      admin_notes: body.admin_notes,
    });
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Demande IRC introuvable." },
        { status: 404 }
      );
    }
    revalidatePath("/admin/irc");
    revalidatePath("/admin");
    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise à jour de la demande IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deleted = await deleteIrcRequest(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Demande IRC introuvable." },
        { status: 404 }
      );
    }
    revalidatePath("/admin/irc");
    revalidatePath("/admin");
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression de la demande IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
