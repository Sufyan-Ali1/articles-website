import type { QRSettings, QRType, QRValues } from "./types";

export const QR_TYPES: readonly {
  id: QRType;
  label: string;
  description: string;
}[] = [
  {
    id: "url",
    label: "Website",
    description:
      "Convert a website URL, social media profile, online menu, or any public web page into a QR code.",
  },
  {
    id: "text",
    label: "Text",
    description: "Share a plain-text message that appears when scanned.",
  },
  {
    id: "wifi",
    label: "Wi-Fi",
    description: "Help visitors join your wireless network.",
  },
  {
    id: "contact",
    label: "Contact",
    description: "Share contact details as a vCard.",
  },
  {
    id: "email",
    label: "Email",
    description: "Prepare an email with a recipient, subject, and message.",
  },
  {
    id: "phone",
    label: "Phone",
    description: "Open a phone number in the scanner’s dialer.",
  },
  {
    id: "sms",
    label: "SMS",
    description: "Prepare a text message to a phone number.",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    description: "Open a WhatsApp chat with an optional message.",
  },
];
export const DEFAULT_SETTINGS: QRSettings = {
  foreground: "#000000",
  background: "#ffffff",
  size: 1024,
  error_correction: "M",
  margin: 4,
  has_logo: false,
};
export const EMPTY_VALUES: QRValues = {
  url: "",
  text: "",
  ssid: "",
  password: "",
  security: "WPA",
  hidden: false,
  firstName: "",
  lastName: "",
  organization: "",
  contactPhone: "",
  contactEmail: "",
  website: "",
  address: "",
  email: "",
  subject: "",
  message: "",
  phone: "",
};
export const QR_ROUTE = "/tools/qr-code-generator";
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
