/**
 * Waktu acuan data mock (PRD 15.2 — tampilan memakai zona Asia/Jakarta).
 *
 * Dipisah dari `lib/data/admin.ts` agar komponen klien dapat memakainya tanpa
 * ikut menarik modul yang bergantung pada API server (`next/headers`).
 */
export const mockNow = "2026-12-11T08:00:00.000Z";
