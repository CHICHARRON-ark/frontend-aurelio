export const ALLOWED_DOMAINS = new Set([
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "yahoo.com",
]);

export function digitsOnly(value, max) {
  const digits = String(value || "").replace(/\D/g, "");
  return max ? digits.slice(0, max) : digits;
}

export function maskName(value) {
  return String(value || "")
    .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s.'-]/g, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, 60);
}

export function maskLabel(value) {
  return String(value || "")
    .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9\s.'°ª/-]/g, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, 80);
}

export function maskPhone(value) {
  const digits = digitsOnly(value, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function maskCard(value) {
  return digitsOnly(value, 16).replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function maskExp(value) {
  const digits = digitsOnly(value, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function maskCvc(value) {
  return digitsOnly(value, 4);
}

export function nameError(value) {
  if (String(value || "").trim().length < 2) return "Escribe tu nombre.";
  return "";
}

export function phoneError(value) {
  const digits = digitsOnly(value);
  if (!digits) return "Escribe tu teléfono.";
  if (digits.length !== 10) return "El teléfono debe tener 10 dígitos.";
  return "";
}

export function emailError(email) {
  const value = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Escribe un correo válido.";
  const domain = value.slice(value.lastIndexOf("@") + 1);
  if (!ALLOWED_DOMAINS.has(domain)) {
    return "Ese dominio no está permitido. Usa Gmail, Outlook, Hotmail, Live, iCloud o Yahoo.";
  }
  return "";
}

export function passwordError(password) {
  if (String(password || "").length < 8) return "La contraseña debe tener al menos 8 caracteres.";
  return "";
}
