"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Patient, PatientWithLatestVisit } from "@/lib/types/database";
import { deleteAllSupportingExamForVisit } from "./supporting-exam";

type PatientFilters = {
  q?: string;
  gender?: "laki-laki" | "perempuan" | "";
  sort?: "terbaru" | "nama";
};

export async function listPatients(
  filters: PatientFilters
): Promise<{ patients: PatientWithLatestVisit[]; error: string | null }> {
  const supabase = await createClient();

  let query = supabase
    .from("patients")
    .select("*, visits(visit_date, status)");

  if (filters.q) {
    query = query.ilike("full_name", `%${filters.q}%`);
  }
  if (filters.gender) {
    query = query.eq("gender", filters.gender);
  }

  if (filters.sort === "nama") {
    query = query.order("full_name", { ascending: true });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;

  if (error) {
    return { patients: [], error: error.message };
  }

  return { patients: (data ?? []) as PatientWithLatestVisit[], error: null };
}

export async function getPatient(id: string): Promise<Patient | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("patients").select("*").eq("id", id).single();
  return (data as Patient) ?? null;
}

export async function getPatientVisits(patientId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("visits")
    .select("*, physical_exam(weight_kg, height_cm), management_plan(diagnosis)")
    .eq("patient_id", patientId)
    .order("visit_date", { ascending: true });

  return (data ?? []).map((v: any) => ({
    ...v,
    physical_exam: Array.isArray(v.physical_exam) ? v.physical_exam[0] ?? null : v.physical_exam,
    management_plan: Array.isArray(v.management_plan) ? v.management_plan[0] ?? null : v.management_plan,
  }));
}

export async function createPatient(formData: FormData) {
  const supabase = await createClient();

  const payload = {
    full_name: String(formData.get("full_name") ?? "").trim(),
    birth_date: String(formData.get("birth_date") ?? ""),
    gender: String(formData.get("gender") ?? ""),
    parent_name: String(formData.get("parent_name") ?? "").trim(),
    parent_phone: String(formData.get("parent_phone") ?? "").trim() || null,
    address: String(formData.get("address") ?? "").trim() || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  };

  const { data, error } = await supabase
    .from("patients")
    .insert(payload)
    .select("id")
    .single();

  if (error) {
    redirect(`/dashboard/patients/new?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard/patients");
  revalidatePath("/dashboard");

  const redirectTo = String(formData.get("redirect_to") ?? "");
  if (redirectTo === "input" && data) {
    redirect(`/dashboard/input?patient_id=${data.id}`);
  }

  redirect("/dashboard/patients");
}

export async function updatePatient(id: string, formData: FormData) {
  const supabase = await createClient();

  const payload = {
    full_name: String(formData.get("full_name") ?? "").trim(),
    birth_date: String(formData.get("birth_date") ?? ""),
    gender: String(formData.get("gender") ?? ""),
    parent_name: String(formData.get("parent_name") ?? "").trim(),
    parent_phone: String(formData.get("parent_phone") ?? "").trim() || null,
    address: String(formData.get("address") ?? "").trim() || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  };

  const { error } = await supabase.from("patients").update(payload).eq("id", id);

  if (error) {
    redirect(`/dashboard/patients/${id}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(`/dashboard/patients/${id}`);
  revalidatePath("/dashboard/patients");
  redirect(`/dashboard/patients/${id}`);
}

export async function deletePatient(id: string) {
  const supabase = await createClient();

  // Hapus dulu semua file Storage dari setiap kunjungan pasien ini,
  // karena cascade DB tidak menyentuh Storage.
  const { data: visits } = await supabase.from("visits").select("id").eq("patient_id", id);
  if (visits) {
    for (const v of visits) {
      await deleteAllSupportingExamForVisit(v.id);
    }
  }

  await supabase.from("patients").delete().eq("id", id);

  revalidatePath("/dashboard/patients");
  revalidatePath("/dashboard/visits");
  revalidatePath("/dashboard");
  redirect("/dashboard/patients");
}

export async function searchPatientsLite(q: string) {
  const supabase = await createClient();
  let query = supabase
    .from("patients")
    .select("id, full_name, birth_date, gender, parent_name")
    .order("full_name", { ascending: true })
    .limit(20);

  if (q) {
    query = query.ilike("full_name", `%${q}%`);
  }

  const { data } = await query;
  return data ?? [];
}
