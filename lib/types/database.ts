export type Gender = "laki-laki" | "perempuan";
export type VisitStatus = "berjalan" | "selesai";

export interface Patient {
  id: string;
  full_name: string;
  birth_date: string;
  gender: Gender;
  parent_name: string;
  parent_phone: string | null;
  address: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Visit {
  id: string;
  patient_id: string;
  visit_date: string;
  status: VisitStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Anamnesis {
  id: string;
  visit_id: string;
  chief_complaint: string;
  history_of_illness: string | null;
  past_medical_history: string | null;
  birth_history: string | null;
  immunization_history: string | null;
  family_history: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Vitals {
  nadi?: number;
  suhu?: number;
  napas?: number;
  spo2?: number;
  tekanan_darah?: string;
}

export interface PhysicalExam {
  id: string;
  visit_id: string;
  weight_kg: number | null;
  height_cm: number | null;
  head_circumference_cm: number | null;
  vitals: Vitals;
  general_appearance: string | null;
  systemic_exam: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SupportingExam {
  id: string;
  visit_id: string;
  exam_type: string;
  description: string | null;
  file_url: string;
  file_name: string;
  created_by: string;
  created_at: string;
}

export interface ManagementPlan {
  id: string;
  visit_id: string;
  diagnosis: string | null;
  treatment_notes: string;
  medications: string | null;
  follow_up_plan: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CpptNote {
  id: string;
  visit_id: string;
  subjective: string | null;
  objective: string | null;
  assessment: string | null;
  planning: string | null;
  created_by: string;
  created_at: string;
}

export interface PatientWithLatestVisit extends Patient {
  visits: { visit_date: string; status: VisitStatus }[];
}

export interface VisitWithPatient extends Visit {
  patient: Patient;
}

export interface VisitFull extends Visit {
  patient: Patient;
  anamnesis: Anamnesis | null;
  physical_exam: PhysicalExam | null;
  supporting_exam: SupportingExam[];
  management_plan: ManagementPlan | null;
  cppt_notes: CpptNote[];
}
