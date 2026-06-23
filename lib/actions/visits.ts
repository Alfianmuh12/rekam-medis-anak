"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { VisitFull, VisitStatus } from "@/lib/types/database";
import { deleteAllSupportingExamForVisit } from "./supporting-exam";

type VisitFilters = {
  q?: string;
  status?: VisitStatus | "";
  from?: string;
  to?: string;
};

export async function listVisits(filters: VisitFilters) {
  const supabase = await createClient();

  let query = supabase
    .from("visits")
    .select("*, patient:patients(*)")
    .order("visit_date", { ascending: false });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.from) {
    query = query.gte("visit_date", filters.from);
  }
  if (filters.to) {
    query = query.lte("visit_date", `${filters.to}T23:59:59`);
  }

  const { data, error } = await query;
  if (error) {
    return { visits: [], error: error.message };
  }

  let visits = data ?? [];

  // Filter nama pasien di sisi server action (join filter butuh nested filter,
  // lebih sederhana & jelas dilakukan di sini karena jumlah baris per dokter wajar).
  if (filters.q) {
    const q = filters.q.toLowerCase();
    visits = visits.filter((v: any) => v.patient?.full_name?.toLowerCase().includes(q));
  }

  return { visits, error: null };
}

export async function getVisitFull(id: string): Promise<VisitFull | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("visits")
    .select(
      `*, patient:patients(*),
       anamnesis(*),
       physical_exam(*),
       supporting_exam(*),
       management_plan(*),
       cppt_notes(*)`
    )
    .eq("id", id)
    .single();

  if (!data) return null;

  return {
    ...data,
    anamnesis: Array.isArray(data.anamnesis) ? data.anamnesis[0] ?? null : data.anamnesis,
    physical_exam: Array.isArray(data.physical_exam) ? data.physical_exam[0] ?? null : data.physical_exam,
    management_plan: Array.isArray(data.management_plan) ? data.management_plan[0] ?? null : data.management_plan,
    cppt_notes: data.cppt_notes ?? [],
    supporting_exam: data.supporting_exam ?? [],
  } as VisitFull;
}

export async function startVisit(patientId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("visits")
    .insert({ patient_id: patientId })
    .select("id")
    .single();

  if (error || !data) {
    redirect(
      `/dashboard/input?error=${encodeURIComponent(error?.message ?? "Gagal membuat kunjungan")}`
    );
  }

  revalidatePath("/dashboard/visits");
  redirect(`/dashboard/input/${data.id}`);
}

export async function setVisitStatus(visitId: string, status: VisitStatus) {
  const supabase = await createClient();
  await supabase.from("visits").update({ status }).eq("id", visitId);
  revalidatePath("/dashboard/visits");
  revalidatePath(`/dashboard/visits/${visitId}`);
}

export async function finishVisit(visitId: string) {
  await setVisitStatus(visitId, "selesai");
  redirect(`/dashboard/visits/${visitId}`);
}

export async function deleteVisit(visitId: string) {
  const supabase = await createClient();

  // Hapus dulu file di Storage karena cascade DB tidak menyentuh Storage.
  await deleteAllSupportingExamForVisit(visitId);

  await supabase.from("visits").delete().eq("id", visitId);

  revalidatePath("/dashboard/visits");
  revalidatePath("/dashboard/patients");
  revalidatePath("/dashboard");
  redirect("/dashboard/visits");
}

export async function listOngoingVisits() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("visits")
    .select("*, patient:patients(*)")
    .eq("status", "berjalan")
    .order("visit_date", { ascending: false });
  return data ?? [];
}
