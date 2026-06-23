"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function saveAnamnesis(visitId: string, formData: FormData) {
  const supabase = await createClient();

  const payload = {
    visit_id: visitId,
    chief_complaint: String(formData.get("chief_complaint") ?? "").trim(),
    history_of_illness: String(formData.get("history_of_illness") ?? "").trim() || null,
    past_medical_history: String(formData.get("past_medical_history") ?? "").trim() || null,
    birth_history: String(formData.get("birth_history") ?? "").trim() || null,
    immunization_history: String(formData.get("immunization_history") ?? "").trim() || null,
    family_history: String(formData.get("family_history") ?? "").trim() || null,
  };

  const { error } = await supabase
    .from("anamnesis")
    .upsert(payload, { onConflict: "visit_id" });

  revalidatePath(`/dashboard/input/${visitId}`);
  revalidatePath(`/dashboard/visits/${visitId}`);

  return { error: error?.message ?? null };
}

export async function getAnamnesis(visitId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("anamnesis")
    .select("*")
    .eq("visit_id", visitId)
    .maybeSingle();
  return data ?? null;
}
