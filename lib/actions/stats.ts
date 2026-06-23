"use server";

import { createClient } from "@/lib/supabase/server";

export async function getDashboardStats() {
  const supabase = await createClient();

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [patientsCount, visitsThisMonth, visitsToday, ongoing, recentVisits] = await Promise.all([
    supabase.from("patients").select("id", { count: "exact", head: true }),
    supabase
      .from("visits")
      .select("id", { count: "exact", head: true })
      .gte("visit_date", startOfMonth.toISOString()),
    supabase
      .from("visits")
      .select("id", { count: "exact", head: true })
      .gte("visit_date", startOfToday.toISOString()),
    supabase.from("visits").select("id", { count: "exact", head: true }).eq("status", "berjalan"),
    supabase
      .from("visits")
      .select("*, patient:patients(*)")
      .order("visit_date", { ascending: false })
      .limit(6),
  ]);

  return {
    totalPatients: patientsCount.count ?? 0,
    visitsThisMonth: visitsThisMonth.count ?? 0,
    visitsToday: visitsToday.count ?? 0,
    ongoingVisits: ongoing.count ?? 0,
    recentVisits: recentVisits.data ?? [],
  };
}

export async function getAnalyticsData() {
  const supabase = await createClient();

  const [patientsRes, visitsRes] = await Promise.all([
    supabase.from("patients").select("id, full_name, birth_date, gender"),
    supabase
      .from("visits")
      .select("id, patient_id, visit_date, physical_exam(weight_kg, height_cm)")
      .order("visit_date", { ascending: true }),
  ]);

  const visits = (visitsRes.data ?? []).map((v: any) => ({
    id: v.id,
    patient_id: v.patient_id,
    visit_date: v.visit_date,
    physical_exam: Array.isArray(v.physical_exam) ? v.physical_exam[0] ?? null : v.physical_exam,
  }));

  return {
    patients: patientsRes.data ?? [],
    visits,
  };
}
