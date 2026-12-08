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
export interface QRLogo {
  dataUrl: string;
  width: number;
  height: number;
}
export interface QRResult {
  svg: string;
  previewUrl: string;
  settings: QRSettings;
  moduleCount: number;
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
