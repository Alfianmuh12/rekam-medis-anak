export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateInput(iso: string): string {
  return iso.slice(0, 10);
}

export function genderLabel(gender: string): string {
  return gender === "laki-laki" ? "Laki-laki" : "Perempuan";
}
