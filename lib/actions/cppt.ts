"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function addCpptNote(visitId: string, formData: FormData) {
  const supabase = await createClient();

  const payload = {
    visit_id: visitId,
    subjective: String(formData.get("subjective") ?? "").trim() || null,
    objective: String(formData.get("objective") ?? "").trim() || null,
    assessment: String(formData.get("assessment") ?? "").trim() || null,
    planning: String(formData.get("planning") ?? "").trim() || null,
  };

  const { error } = await supabase.from("cppt_notes").insert(payload);

  revalidatePath(`/dashboard/input/${visitId}`);
  revalidatePath(`/dashboard/visits/${visitId}`);

  if (error) {
    redirect(`/dashboard/input/${visitId}?step=5&error=${encodeURIComponent(error.message)}`);
  }
  redirect(`/dashboard/input/${visitId}?step=5`);
}

export async function listCpptNotes(visitId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("cppt_notes")
    .select("*")
    .eq("visit_id", visitId)
    .order("created_at", { ascending: true });
  return data ?? [];
}

export async function deleteCpptNote(id: string, visitId: string) {
  const supabase = await createClient();
  await supabase.from("cppt_notes").delete().eq("id", id);
  revalidatePath(`/dashboard/input/${visitId}`);
  revalidatePath(`/dashboard/visits/${visitId}`);
}
