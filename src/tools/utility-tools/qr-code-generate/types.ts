import type { BuiltinLogoId } from "./builtin-logos";
import type { QRDesign } from "./frames";

export type QRType =
  "url" | "text" | "wifi" | "contact" | "email" | "phone" | "sms" | "whatsapp";
export type ErrorCorrection = "L" | "M" | "Q" | "H";
export type ExportFormat = "png" | "svg";
export type QRErrorCode =
  | "invalid_input"
  | "capacity_exceeded"
  | "generation_failed"
  | "download_failed"
  | "logo_invalid";
export interface QRSettings {
  foreground: string;
  background: string;
  size: number;
  error_correction: ErrorCorrection;
  margin: number;
  has_logo: boolean;
}
export interface QRValues {
  url: string;
  text: string;
  ssid: string;
  password: string;
  security: "WPA" | "WEP" | "nopass";
  hidden: boolean;
  firstName: string;
  lastName: string;
  organization: string;
  contactPhone: string;
  contactEmail: string;
  website: string;
  address: string;
  email: string;
  subject: string;
  message: string;
  phone: string;
}
export type QRLogo = { width: number; height: number } & (
  | { dataUrl: string; builtin?: never }
  | { builtin: BuiltinLogoId; dataUrl?: never }
);
export interface QRResult {
  svg: string;
  previewUrl: string;
  settings: QRSettings;
  moduleCount: number;
  design: QRDesign;
}
export interface QRGeneration extends QRResult {
  operationId: string;
  type: QRType;
  fingerprint: string;
}
export class QRToolError extends Error {
  constructor(
    public code: QRErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "QRToolError";
  }
}
