"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const BUCKET = "supporting-exam-files";

export async function addSupportingExam(visitId: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/dashboard/input/${visitId}?step=3&error=${encodeURIComponent("Sesi login tidak ditemukan.")}`);
  }

  const examType = String(formData.get("exam_type") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const file = formData.get("file") as File | null;

  if (!examType) {
    redirect(`/dashboard/input/${visitId}?step=3&error=${encodeURIComponent("Jenis pemeriksaan wajib diisi.")}`);
  }
  if (!file || file.size === 0) {
    redirect(`/dashboard/input/${visitId}?step=3&error=${encodeURIComponent("File belum dipilih.")}`);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${user.id}/${visitId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type || undefined,
  });

  if (uploadError) {
    redirect(`/dashboard/input/${visitId}?step=3&error=${encodeURIComponent(`Gagal mengunggah file: ${uploadError.message}`)}`);
  }

  const { error: insertError } = await supabase.from("supporting_exam").insert({
    visit_id: visitId,
    exam_type: examType,
    description,
    file_url: path,
    file_name: file.name,
  });

  if (insertError) {
    await supabase.storage.from(BUCKET).remove([path]);
    redirect(`/dashboard/input/${visitId}?step=3&error=${encodeURIComponent(`Gagal menyimpan data: ${insertError.message}`)}`);
  }

  revalidatePath(`/dashboard/input/${visitId}`);
  revalidatePath(`/dashboard/visits/${visitId}`);
  redirect(`/dashboard/input/${visitId}?step=3`);
}

export async function deleteAllSupportingExamForVisit(visitId: string) {
  const supabase = await createClient();
  const { data: files } = await supabase
    .from("supporting_exam")
    .select("file_url")
    .eq("visit_id", visitId);

  if (files && files.length > 0) {
    await supabase.storage.from(BUCKET).remove(files.map((f) => f.file_url));
  }
}

export async function listSupportingExam(visitId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("supporting_exam")
    .select("*")
    .eq("visit_id", visitId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function deleteSupportingExam(id: string, fileUrl: string, visitId: string) {
  const supabase = await createClient();
  await supabase.storage.from(BUCKET).remove([fileUrl]);
  await supabase.from("supporting_exam").delete().eq("id", id);
  revalidatePath(`/dashboard/input/${visitId}`);
  revalidatePath(`/dashboard/visits/${visitId}`);
}

export async function getSupportingExamSignedUrl(fileUrl: string) {
  const supabase = await createClient();
  const { data } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(fileUrl, 60 * 10);
  return data?.signedUrl ?? null;
}
