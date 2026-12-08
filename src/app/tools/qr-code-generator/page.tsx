import { QRGenerator } from "@/components/tools/qr-code-generator/qr-generator";
import { QRHelp } from "@/components/tools/qr-code-generator/qr-help";
import { analyticsEnabled } from "@/lib/config";
import { metadata, safeJsonLd } from "@/lib/seo/metadata";
import qrCodeGeneratorSchema from "@/lib/seo/qr-code-generator.json";

export const generateMetadata = () => {
  const title = "Free QR Code Generator – No Sign-Up, No Expiry";
  const description =
    "Create free QR codes for URLs, Wi-Fi, text, contacts and WhatsApp. Add your logo, customize colors and download PNG or SVG. No sign-up required.";
  const ogTitle = "Free QR Code Generator – Create Custom QR Codes Online";
  const ogDescription =
    "Generate custom QR codes for websites, Wi-Fi, text and more. Add your logo, personalize colors and download free PNG or SVG files.";
  const base = metadata(title, description, "/tools/qr-code-generator");
  return {
    ...base,
    title: { absolute: title },
    keywords: [
      "Free QR Code Generator",
      "QR Code Generator",
      "Online QR Code Generator",
      "Custom QR Code Generator",
      "QR Code Generator With Logo",
      "Free QR Code Generator No Sign Up",
      "Free QR Code Generator No Expiration",
      "Static QR Code Generator",
    ],
    openGraph: {
      ...base.openGraph,
      title: ogTitle,
      description: ogDescription,
    },
    twitter: {
      ...base.twitter,
      title: ogTitle,
      description: ogDescription,
    },
  };
};
export default function QRCodeGeneratorPage() {
  return (
    <>
      <script
        id="qr-code-generator-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(qrCodeGeneratorSchema) }}
      />
      <QRGenerator analyticsEnabled={analyticsEnabled}>
        <QRHelp />
      </QRGenerator>
    </>
  );
}
