import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { deleteIrcProgram, saveIrcProgram } from "@/lib/services/irc.service";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const saved = await saveIrcProgram({ ...body, id });
    revalidatePath("/executive-education/irc");
    revalidatePath("/admin/irc");
    revalidatePath("/admin");
    return NextResponse.json({ success: true, data: saved });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise à jour du programme IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deleted = await deleteIrcProgram(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Programme IRC introuvable." },
        { status: 404 }
      );
    }
    revalidatePath("/executive-education/irc");
    revalidatePath("/admin/irc");
    revalidatePath("/admin");
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression du programme IRC";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
