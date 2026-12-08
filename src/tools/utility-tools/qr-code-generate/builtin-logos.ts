import {
  siWhatsapp,
  siFacebook,
  siInstagram,
  siYoutube,
  siX,
  siTelegram,
  siTiktok,
  siSpotify,
  siGithub,
  siDiscord,
  siPinterest,
  type SimpleIcon,
} from "simple-icons";

function brand<const Id extends string>(
  id: Id,
  label: string,
  icon: SimpleIcon,
) {
  return { id, label, color: `#${icon.hex}`, path: icon.path, stroke: false };
}

// Only these named icons are bundled. No CDN requests or uploaded files are used.
export const BUILTIN_LOGOS = [
  brand("whatsapp", "WhatsApp", siWhatsapp),
  brand("facebook", "Facebook", siFacebook),
  brand("instagram", "Instagram", siInstagram),
  brand("youtube", "YouTube", siYoutube),
  brand("x", "X", siX),
  brand("telegram", "Telegram", siTelegram),
  brand("tiktok", "TikTok", siTiktok),
  brand("spotify", "Spotify", siSpotify),
  brand("github", "GitHub", siGithub),
  brand("discord", "Discord", siDiscord),
  brand("pinterest", "Pinterest", siPinterest),
  {
    id: "wifi",
    label: "Wi-Fi",
    color: "#0865cc",
    stroke: true,
    path: "M2 8.8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0M12 19h.01",
  },
  {
    id: "email",
    label: "Email",
    color: "#0865cc",
    stroke: true,
    path: "M3 5h18v14H3zM3 5l9 7 9-7",
  },
  {
    id: "phone",
    label: "Phone",
    color: "#23865f",
    stroke: true,
    path: "M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2z",
  },
] as const;
export type BuiltinLogoId = (typeof BUILTIN_LOGOS)[number]["id"];
export function getBuiltinLogo(id: string) {
  return BUILTIN_LOGOS.find((logo) => logo.id === id);
}

export function builtinLogoSvg(id: string): string | null {
  const logo = getBuiltinLogo(id);
  if (!logo) return null;
  return logo.stroke
    ? `<path d="${logo.path}" fill="none" stroke="${logo.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="${logo.path}" fill="${logo.color}"/>`;
}
