import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Menggabungkan className dengan dukungan kondisional dan penghapusan konflik utility. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
