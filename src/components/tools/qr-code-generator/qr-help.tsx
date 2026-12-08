import { ToolFaq } from "../tool-faq";
import {
  ToolCardSection,
  ToolComparison,
  ToolRelatedGuides,
  ToolRelatedTools,
} from "../content/tool-content";
import {
  qrBenefits,
  qrComparisonColumns,
  qrComparisonRows,
  qrRelatedGuides,
  qrRelatedTools,
  qrScanningTips,
  qrSteps,
  qrSupportedTypes,
  qrUseCases,
} from "./qr-page-content";
import { qrFaqItems } from "./qr-faq-content";

export function QRHelp() {
  return (
    <>
      <ToolCardSection
        id="qr-how"
        eyebrow="SIMPLE STEPS TO GET STARTED"
        title="How to Create a QR Code"
        description="Create a free QR code online in four simple steps. No account, software installation, or technical knowledge required."
        variant="steps"
        items={qrSteps}
      />
      <ToolCardSection
        id="qr-benefits"
        eyebrow="BUILT FOR EVERYDAY USE"
        title="Why Use Our Free QR Code Generator?"
        description="Create personalized QR codes for personal, educational, and business use without subscriptions or complicated software. Our online QR code maker gives you control over your design, content, and download format."
        columns={4}
        items={qrBenefits}
      />
      <ToolCardSection
        id="qr-types"
        eyebrow="ONE TOOL, EIGHT POSSIBILITIES"
        title="Supported QR Code Types"
        description="Choose from eight QR code types to share links, information, and contact details in a format that suits your needs."
        columns={4}
        items={qrSupportedTypes}
      />
      <ToolCardSection
        id="qr-uses"
        eyebrow="PUT YOUR QR CODES TO WORK"
        title="Popular Ways to Use QR Codes"
        description="QR codes connect physical materials with digital information. From restaurant menus to business cards, a single scan can help people access the information they need."
        items={qrUseCases}
      />
      <ToolCardSection
        id="qr-tips"
        eyebrow="BEFORE YOU SHARE"
        title="Tips for Better QR Code Scanning and Printing"
        description="A good-looking QR code is only useful if people can scan it reliably. Follow these practical recommendations when customizing, downloading, and printing your QR codes."
        variant="tips"
        items={qrScanningTips}
      />
      <ToolComparison
        id="qr-comparison"
        title="Static vs. Dynamic QR Codes"
        description="Understanding the difference between static and dynamic QR codes helps you choose the right option for your project."
        columns={qrComparisonColumns}
        rows={qrComparisonRows}
        intro={
          <p>
            A static QR code stores information directly in its pattern. A
            dynamic QR code typically stores a redirect URL that allows the
            destination to be managed after the QR code has been created.
          </p>
        }
        note={
          <>
            <strong>Available on Ask &amp; Explore</strong>
            <p>
              Our free static QR code generator encodes your information
              directly into the QR code without requiring an Ask &amp; Explore
              redirect service.
            </p>
            <p>
              Static QR codes are suitable for permanent website addresses,
              business cards, Wi-Fi sharing, printed materials, and information
              that does not need to be changed after generation.
            </p>
          </>
        }
      />
      <ToolFaq
        id="qr-faq"
        title="Frequently Asked Questions"
        eyebrow="A LITTLE HELP"
        defaultOpenIndex={0}
        description="Find answers to common questions about creating, customizing, downloading, and using free QR codes."
        items={qrFaqItems}
      />
      <ToolRelatedTools
        id="qr-related-tools"
        description="More useful tools for your next project."
        items={qrRelatedTools}
      />
      <ToolRelatedGuides
        id="qr-related-guides"
        description="Practical guides to creating, sharing, and printing QR codes."
        items={qrRelatedGuides}
      />
    </>
  );
}
