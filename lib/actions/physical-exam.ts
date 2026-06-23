"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Vitals } from "@/lib/types/database";

function numOrNull(v: FormDataEntryValue | null): number | null {
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

export async function savePhysicalExam(visitId: string, formData: FormData) {
  const supabase = await createClient();

  const vitals: Vitals = {};
  const nadi = numOrNull(formData.get("nadi"));
  const suhu = numOrNull(formData.get("suhu"));
  const napas = numOrNull(formData.get("napas"));
  const spo2 = numOrNull(formData.get("spo2"));
  const tekananDarah = String(formData.get("tekanan_darah") ?? "").trim();
  if (nadi != null) vitals.nadi = nadi;
  if (suhu != null) vitals.suhu = suhu;
  if (napas != null) vitals.napas = napas;
  if (spo2 != null) vitals.spo2 = spo2;
  if (tekananDarah) vitals.tekanan_darah = tekananDarah;

  const payload = {
    visit_id: visitId,
    weight_kg: numOrNull(formData.get("weight_kg")),
    height_cm: numOrNull(formData.get("height_cm")),
    head_circumference_cm: numOrNull(formData.get("head_circumference_cm")),
    vitals,
    general_appearance: String(formData.get("general_appearance") ?? "").trim() || null,
    systemic_exam: String(formData.get("systemic_exam") ?? "").trim() || null,
  };

  const { error } = await supabase
    .from("physical_exam")
    .upsert(payload, { onConflict: "visit_id" });

  revalidatePath(`/dashboard/input/${visitId}`);
  revalidatePath(`/dashboard/visits/${visitId}`);

  return { error: error?.message ?? null };
}

export async function getPhysicalExam(visitId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("physical_exam")
    .select("*")
    .eq("visit_id", visitId)
    .maybeSingle();
  return data ?? null;
}
