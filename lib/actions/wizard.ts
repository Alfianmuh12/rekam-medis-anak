"use server";

import { redirect } from "next/navigation";
import { saveAnamnesis } from "./anamnesis";
import { savePhysicalExam } from "./physical-exam";
import { saveManagementPlan } from "./management-plan";

export async function saveAnamnesisAndContinue(visitId: string, formData: FormData) {
  const { error } = await saveAnamnesis(visitId, formData);
  if (error) {
    redirect(`/dashboard/input/${visitId}?step=1&error=${encodeURIComponent(error)}`);
  }
  redirect(`/dashboard/input/${visitId}?step=2`);
}

export async function savePhysicalExamAndContinue(visitId: string, formData: FormData) {
  const { error } = await savePhysicalExam(visitId, formData);
  if (error) {
    redirect(`/dashboard/input/${visitId}?step=2&error=${encodeURIComponent(error)}`);
  }
  redirect(`/dashboard/input/${visitId}?step=3`);
}

export async function saveManagementPlanAndContinue(visitId: string, formData: FormData) {
  const { error } = await saveManagementPlan(visitId, formData);
  if (error) {
    redirect(`/dashboard/input/${visitId}?step=4&error=${encodeURIComponent(error)}`);
  }
  redirect(`/dashboard/input/${visitId}?step=5`);
}
