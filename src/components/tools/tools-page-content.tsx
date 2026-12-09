import Link from "next/link";
import {
  Download,
  Globe,
  MousePointer2,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import { ToolCardSection } from "./content/tool-content";
import { ToolFaq } from "./tool-faq";

/** Supporting directory content stays on the server, outside the filter bundle. */
export function ToolsPageContent() {
  return (
    <>
      <ToolCardSection
        id="tools-how"
        eyebrow="Get started in your browser"
        title="How to use our free online tools"
        description="Choose an available utility, enter the information it needs, and save your result. No software installation is needed for the QR code generator."
        variant="steps"
        columns={3}
        items={[
          {
            title: "Choose an online utility",
            description:
              "Browse the available tools or search by name. Open the QR code generator to turn a link, text, or contact details into a scannable code.",
            icon: MousePointer2,
          },
          {
            title: "Add your details",
            description:
              "Enter the content you want to share. In the QR generator, you can adjust colors and size, add a logo, and check a live preview.",
            icon: SlidersHorizontal,
          },
          {
            title: "Download and check",
            description:
              "Save your QR code as a PNG for digital sharing or an SVG for printing. Scan the finished file before putting it on a menu, business card, or poster.",
            icon: Download,
          },
        ]}
      />
      <ToolCardSection
        id="tools-benefits"
        eyebrow="Simple and practical"
        title="Online utilities without the extra setup"
        description="Start with a free web tool that works on your phone, tablet, or computer. The QR generator is available now, with its features and privacy details explained on the tool page."
        items={[
          {
            title: "No sign-up required",
            description:
              "Create, customize, and download static QR codes without an account, email sign-up, or paid subscription.",
            icon: UserRound,
          },
          {
            title: "Use a modern web browser",
            description:
              "Open the tool on a mobile device or desktop. QR generation and downloads work in your browser with JavaScript enabled.",
            icon: Globe,
          },
          {
            title: "Know how your content is handled",
            description:
              "QR content and uploaded logos are processed on your device. Check the tool’s privacy information before sharing sensitive details.",
            icon: ShieldCheck,
          },
        ]}
      />
      <ToolFaq
        id="tools-faq"
        eyebrow="Before you start"
        title="Questions about our free online tools"
        description="Find out what is available, how to get started, and where to check each tool’s features."
        items={[
          {
            question: "Which online tools are available?",
            answer: (
              <p>
                The{" "}
                <Link prefetch={false} href="/tools/qr-code-generator">
                  free QR code generator
                </Link>{" "}
                is currently available. It supports websites, text, Wi-Fi,
                contact cards, email, phone numbers, SMS, and WhatsApp. This
                directory lists published tools only.
              </p>
            ),
          },
          {
            question: "Are the tools free, and do I need an account?",
            answer: (
              <p>
                The QR code generator is free to use without signing up. You can
                customize a static QR code and download PNG or SVG files without
                a subscription.
              </p>
            ),
          },
          {
            question: "Can I use these browser-based tools on my phone?",
            answer: (
              <p>
                Yes. The QR generator works in modern mobile, tablet, and
                desktop browsers with JavaScript enabled. You do not need to
                install a separate app to create or download a code.
              </p>
            ),
          },
          {
            question: "Can I use a QR code for business materials?",
            answer: (
              <p>
                Yes. You can link to a menu, booking page, portfolio, or
                business website. The{" "}
                <Link prefetch={false} href="/tools/qr-code-generator">
                  QR code generator
                </Link>{" "}
                includes customization, download options, and scanning tips.
                Test the finished code at its intended size before printing in
                bulk.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
