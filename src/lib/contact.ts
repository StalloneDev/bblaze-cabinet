export interface RawContactInfo {
  email?: string | null;
  email2?: string | null;
  phone?: string | null;
  phone2?: string | null;
  address?: string | null;
  whatsappNumber?: string | null;
  whatsappMsg?: string | null;
}

export interface PhoneEntry {
  country: string;
  city?: string;
  display: string;
  raw: string;
  telHref: string;
  whatsappHref: string;
}

export interface ResolvedContactInfo {
  email1: string;
  email2: string | null;
  emails: string[];
  address: string;
  beninPhone: PhoneEntry;
  togoPhone: PhoneEntry;
  phones: PhoneEntry[];
  whatsappNumber: string;
  whatsappMsg: string;
  whatsappHref: string;
}

export const DEFAULT_CONTACT = {
  email: "contact@cabinetbblaze.com",
  phoneBenin: "+229 01 90 36 23 23",
  phoneTogo: "+228 97 07 04 72",
  address: "Lomé (Togo) — Cotonou (Bénin)",
  whatsappNumber: "+2290190362323",
  whatsappMsg: "Bonjour, je souhaite obtenir des informations sur vos services.",
} as const;

const LEGACY_EMAIL_PATTERN =
  /^(?:[^@]*bblaze[^@]*@gmail\.com|contact@bblaze\.fr|contact@cabinetjuridique\.fr)$/i;

export function sanitizeEmail(email?: string | null): string | null {
  if (!email) return null;
  const trimmed = email.trim();
  if (!trimmed || LEGACY_EMAIL_PATTERN.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function normalizeAddress(address?: string | null): string {
  const trimmed = address?.trim() || "";
  if (
    !trimmed ||
    /^lom[eé]\s*[-–—]\s*cotonou$/i.test(trimmed) ||
    /^cotonou\s*,\s*b[eé]nin$/i.test(trimmed) ||
    /123\s+avenue\s+de\s+la\s+justice/i.test(trimmed)
  ) {
    return DEFAULT_CONTACT.address;
  }
  return trimmed;
}

export function toTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  return `tel:+${digits}`;
}

export function toWhatsAppHref(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "");
  const finalDigits = digits || DEFAULT_CONTACT.whatsappNumber.replace(/\D/g, "");
  if (message && message.trim()) {
    return `https://wa.me/${finalDigits}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${finalDigits}`;
}

export function formatPhoneDisplay(phone: string): string {
  const trimmed = phone.trim().replace(/^\((?:TOGO|B[EÉ]NIN)\)\s*/i, "");
  const digits = trimmed.replace(/\D/g, "");

  if (digits.startsWith("228") && digits.length === 11) {
    return `+228 ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
  }

  if (digits.startsWith("229") && digits.length === 13) {
    return `+229 ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)} ${digits.slice(11, 13)}`;
  }

  if (digits.startsWith("229") && digits.length === 11) {
    return `+229 ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
  }

  return trimmed.startsWith("+") ? trimmed : digits ? `+${digits}` : trimmed;
}

function buildPhoneEntry(country: string, rawPhone: string, whatsappMsg: string, city?: string): PhoneEntry {
  return {
    country,
    city,
    raw: rawPhone,
    display: formatPhoneDisplay(rawPhone),
    telHref: toTelHref(rawPhone),
    whatsappHref: toWhatsAppHref(rawPhone, whatsappMsg),
  };
}

function detectCountry(phone: string): "benin" | "togo" | "other" {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("229") || phone.toUpperCase().includes("BENIN") || phone.toUpperCase().includes("BÉNIN")) {
    return "benin";
  }
  if (digits.startsWith("228") || phone.toUpperCase().includes("TOGO")) {
    return "togo";
  }
  return "other";
}

export function resolveContactInfo(contact?: RawContactInfo | null): ResolvedContactInfo {
  const cleanEmail1 = sanitizeEmail(contact?.email);
  const cleanEmail2 = sanitizeEmail(contact?.email2);

  const email1 = cleanEmail1 || cleanEmail2 || DEFAULT_CONTACT.email;
  const email2 =
    cleanEmail2 && cleanEmail2.toLowerCase() !== email1.toLowerCase() ? cleanEmail2 : null;
  const emails = email2 ? [email1, email2] : [email1];

  const address = normalizeAddress(contact?.address);
  const whatsappMsg = contact?.whatsappMsg?.trim() || DEFAULT_CONTACT.whatsappMsg;

  const rawWa = contact?.whatsappNumber?.trim() || "";
  const waDigits = rawWa.replace(/\D/g, "");
  const whatsappNumber =
    !waDigits || waDigits === "33123456789" || waDigits === "22900000000"
      ? DEFAULT_CONTACT.whatsappNumber
      : rawWa;

  let beninRaw: string = DEFAULT_CONTACT.phoneBenin;
  let togoRaw: string = DEFAULT_CONTACT.phoneTogo;
  const extraEntries: PhoneEntry[] = [];

  for (const candidate of [contact?.phone, contact?.phone2]) {
    const trimmed = candidate?.trim();
    if (!trimmed) continue;
    const digits = trimmed.replace(/\D/g, "");
    if (!digits || digits === "33123456789") continue;

    const country = detectCountry(trimmed);
    if (country === "benin") {
      beninRaw = trimmed;
    } else if (country === "togo") {
      togoRaw = trimmed;
    } else {
      extraEntries.push(buildPhoneEntry("International", trimmed, whatsappMsg));
    }
  }

  const beninPhone = buildPhoneEntry("Bénin", beninRaw, whatsappMsg, "Cotonou");
  const togoPhone = buildPhoneEntry("Togo", togoRaw, whatsappMsg, "Lomé");

  return {
    email1,
    email2,
    emails,
    address,
    beninPhone,
    togoPhone,
    phones: [beninPhone, togoPhone, ...extraEntries],
    whatsappNumber,
    whatsappMsg,
    whatsappHref: toWhatsAppHref(whatsappNumber, whatsappMsg),
  };
}
