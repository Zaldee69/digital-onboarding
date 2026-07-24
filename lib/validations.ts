export function textCharsOnly(value: string): string {
  return value.replace(/[^a-zA-Z\s.,\-'0-9áéíóúàèìòùâêîôûäëïöüãõñçÁÉÍÓÚÀÈÌÒÙÂÊÎÔÛÄËÏÖÜÃÕÑÇ]/g, "");
}

export function numbersOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateURL(url: string): boolean {
  if (!url.trim()) return true;

  try {
    const hasScheme = /^[a-zA-Z][\w+.-]*:\/\//.test(url);
    const normalized = hasScheme ? url : `https://${url}`;
    const u = new URL(normalized);
    const validProtocol = u.protocol === "http:" || u.protocol === "https:";
    const hostname = u.hostname;

    if (!validProtocol || !hostname) return false;
    if (hostname === "localhost") return true;
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)) return true;

    return hostname.includes(".");
  } catch {
    return false;
  }
}

export function validateFileType(file: File, allowed: string[]): boolean {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return allowed.includes(ext);
}

export function validateFileSize(file: File, maxMB: number): boolean {
  return file.size <= maxMB * 1024 * 1024;
}

export type FieldErrors = Record<string, string>;

export function setFieldError(
  errors: FieldErrors,
  field: string,
  msg: string
): FieldErrors {
  return { ...errors, [field]: msg };
}

export function clearFieldError(
  errors: FieldErrors,
  field: string
): FieldErrors {
  const next = { ...errors };
  delete next[field];
  return next;
}

export function scrollToFirstError(errorRecord: FieldErrors) {
  const firstKey = Object.keys(errorRecord)[0];
  if (!firstKey) return;
  const el = document.getElementById(firstKey) ?? document.querySelector(`[data-field="${firstKey}"]`);
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
}
