import { QRGenerator } from "@/components/tools/qr-code-generator/qr-generator";
import { metadata } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  metadata(
    "Free QR Code Generator — Website, Wi-Fi & More",
    "Create custom QR codes for websites, text, Wi-Fi, contacts, email, phone, SMS, and WhatsApp. Add colors and a logo, then download PNG or SVG for free.",
    "/tools/qr-code-generator",
  );
export default function QRCodeGeneratorPage() {
  return <QRGenerator />;
}
