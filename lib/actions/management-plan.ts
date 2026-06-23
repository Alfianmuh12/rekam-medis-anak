"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function saveManagementPlan(visitId: string, formData: FormData) {
  const supabase = await createClient();

  const payload = {
    visit_id: visitId,
    diagnosis: String(formData.get("diagnosis") ?? "").trim() || null,
    treatment_notes: String(formData.get("treatment_notes") ?? "").trim(),
    medications: String(formData.get("medications") ?? "").trim() || null,
    follow_up_plan: String(formData.get("follow_up_plan") ?? "").trim() || null,
  };

  const { error } = await supabase
    .from("management_plan")
    .upsert(payload, { onConflict: "visit_id" });

  revalidatePath(`/dashboard/input/${visitId}`);
  revalidatePath(`/dashboard/visits/${visitId}`);

  return { error: error?.message ?? null };
}

export async function getManagementPlan(visitId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("management_plan")
    .select("*")
    .eq("visit_id", visitId)
    .maybeSingle();
  return data ?? null;
}
