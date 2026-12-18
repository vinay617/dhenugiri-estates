const RAW_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919945042067";
const CLEAN_NUMBER = RAW_NUMBER.replace(/\D/g, "");

export function buildWhatsAppUrl(message?: string): string {
  const url = new URL("https://wa.me");
  url.pathname = "/" + CLEAN_NUMBER;
  if (message) {
    url.searchParams.set("text", message);
  }
  return url.toString();
}
