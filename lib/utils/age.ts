/**
 * Util umur pasien anak. Semua perhitungan berbasis hari kalender,
 * bukan estimasi 30 hari/bulan, supaya konsisten dengan tanggal lahir asli.
 */

export function ageInMonths(birthDateIso: string, atDateIso?: string): number {
  const birth = new Date(birthDateIso);
  const at = atDateIso ? new Date(atDateIso) : new Date();

  let months =
    (at.getFullYear() - birth.getFullYear()) * 12 +
    (at.getMonth() - birth.getMonth());

  if (at.getDate() < birth.getDate()) {
    months -= 1;
  }

  return Math.max(0, months);
}

export function formatAge(birthDateIso: string, atDateIso?: string): string {
  const months = ageInMonths(birthDateIso, atDateIso);
  const years = Math.floor(months / 12);
  const remMonths = months % 12;

  if (years === 0) {
    return `${remMonths} bln`;
  }
  if (remMonths === 0) {
    return `${years} thn`;
  }
  return `${years} thn ${remMonths} bln`;
}
