import {
  MousePointer2,
  SlidersHorizontal,
  QrCode,
  Download,
  Gift,
  UserRound,
  FileImage,
  ShieldCheck,
  Palette,
  LayoutGrid,
  Sparkles,
  Zap,
  Globe,
  Type,
  Wifi,
  ContactRound,
  Mail,
  Phone,
  MessageSquare,
  MessageCircle,
  Utensils,
  Store,
  CalendarDays,
  GraduationCap,
  Package,
  UsersRound,
  Contrast,
  Crop,
  ScanLine,
  Layers,
  ImageOff,
} from "lucide-react";
import type {
  ToolContentCard,
  ToolComparisonColumn,
  ToolComparisonRow,
  ToolRelatedItem,
} from "../content/tool-content";

export const qrSteps = [
  {
    title: "Choose your content",
    description:
      "Select the QR code type you need, such as a website URL, Wi-Fi network, text, or contact information. Enter the details you want to share.",
    icon: MousePointer2,
  },
  {
    title: "Make it your own",
    description:
      "Customize your QR code with different colors, dimensions, and a logo. Keep the design clear and easy to scan.",
    icon: SlidersHorizontal,
  },
  {
    title: "Generate your QR code",
    description:
      "Click Generate QR Code to turn your information into a scannable QR code. Review the preview before downloading.",
    icon: QrCode,
  },
  {
    title: "Download and test",
    description:
      "Download your QR code as a PNG or SVG file. Scan it with your smartphone to confirm it works correctly before sharing or printing.",
    icon: Download,
  },
] satisfies readonly ToolContentCard[];

export const qrBenefits = [
  {
    title: "Free to create and download",
    description:
      "Generate QR codes and download your finished designs without paying for a subscription or purchasing a premium plan.",
    icon: Gift,
  },
  {
    title: "No account needed",
    description:
      "Create a QR code without signing up, providing an email address, or creating an account. Open the tool and start generating immediately.",
    icon: UserRound,
  },
  {
    title: "PNG and SVG downloads",
    description:
      "Download PNG QR codes for websites, social media, and digital documents, or choose scalable SVG files for printing and professional designs.",
    icon: FileImage,
  },
  {
    title: "Your content stays in your browser",
    description:
      "QR code generation takes place directly in your browser, helping keep your entered information and uploaded logos private.",
    icon: ShieldCheck,
  },
  {
    title: "Custom QR codes with logos",
    description:
      "Personalize your QR code with brand colors, adjustable dimensions, and a logo. Create a design that fits your business, campaign, or personal project.",
    icon: Palette,
  },
  {
    title: "Eight supported QR code types",
    description:
      "Generate QR codes for website links, plain text, Wi-Fi networks, contact cards, email, phone numbers, SMS, and WhatsApp conversations.",
    icon: LayoutGrid,
  },
  {
    title: "Quick and easy generation",
    description:
      "Turn your information into a downloadable QR code through a simple interface. Preview your design before saving the finished image.",
    icon: Sparkles,
  },
  {
    title: "No service-based expiration",
    description:
      "Our static QR codes do not depend on an Ask & Explore subscription or redirect service to remain scannable. Linked websites and resources must remain available.",
    icon: Zap,
  },
] satisfies readonly ToolContentCard[];

export const qrSupportedTypes = [
  {
    title: "Website QR Code",
    description:
      "Convert a URL to a QR code for websites, landing pages, digital menus, social media profiles, or online documents. Scanning the code opens the linked page.",
    icon: Globe,
  },
  {
    title: "Text QR Code",
    description:
      "Turn plain text into a QR code for short messages, reference numbers, instructions, or other written information. The encoded text can be read without visiting a website.",
    icon: Type,
  },
  {
    title: "Wi-Fi QR Code",
    description:
      "Create a Wi-Fi QR code using your network name, security type, and password. Compatible devices can connect without manually entering network credentials. Share it only with people you trust.",
    icon: Wifi,
  },
  {
    title: "Contact QR Code",
    description:
      "Generate a vCard QR code to share your name, phone number, email address, and other contact details. Use it on business cards, portfolios, or professional materials.",
    icon: ContactRound,
  },
  {
    title: "Email QR Code",
    description:
      "Create an email QR code that opens a compatible email application with the recipient address and, where supported, a predefined subject and message.",
    icon: Mail,
  },
  {
    title: "Phone QR Code",
    description:
      "Turn a phone number into a QR code that opens the device's dialer. Make it easier for customers or contacts to reach you without typing your number.",
    icon: Phone,
  },
  {
    title: "SMS QR Code",
    description:
      "Generate an SMS QR code with a recipient number and optional message. Compatible devices open a text message draft for the user to review and send.",
    icon: MessageSquare,
  },
  {
    title: "WhatsApp QR Code",
    description:
      "Create a WhatsApp QR code that opens a conversation with a specified phone number. Use it for customer inquiries, business communication, or personal contact.",
    icon: MessageCircle,
  },
] satisfies readonly ToolContentCard[];

export const qrUseCases = [
  {
    title: "Restaurants and cafés",
    description:
      "Create QR codes for digital menus, table displays, reservations, and customer feedback forms. Update the content at an existing menu URL without replacing its printed static QR code.",
    icon: Utensils,
  },
  {
    title: "Small businesses",
    description:
      "Connect customers to your website, online store, product catalog, booking page, or WhatsApp business contact. Add QR codes to flyers, storefronts, receipts, and promotional materials.",
    icon: Store,
  },
  {
    title: "Events and meetups",
    description:
      "Help attendees access event schedules, registration forms, venue information, and announcements. Include QR codes on invitations, posters, and event programs.",
    icon: CalendarDays,
  },
  {
    title: "Learning and classrooms",
    description:
      "Share study materials, educational videos, assignments, presentations, and online resources. Add QR codes to worksheets, classroom displays, and printed learning materials.",
    icon: GraduationCap,
  },
  {
    title: "Product packaging",
    description:
      "Give customers convenient access to product instructions, user manuals, care information, warranty details, or product support pages directly from packaging.",
    icon: Package,
  },
  {
    title: "Personal sharing",
    description:
      "Share your portfolio, social media profile, contact details, or guest Wi-Fi network. Create a QR code for information you want others to access conveniently.",
    icon: UsersRound,
  },
] satisfies readonly ToolContentCard[];

export const qrScanningTips = [
  {
    title: "Keep a strong contrast",
    description:
      "Use a dark foreground against a light background. Black on white is a reliable starting point. Avoid color combinations that make the individual QR code modules difficult to distinguish.",
    icon: Contrast,
  },
  {
    title: "Leave a quiet zone",
    description:
      "Keep a clear border around all four sides of your QR code. Standard QR codes require a quiet zone measuring at least four modules wide. Do not place text, logos, or decorative elements inside this area.",
    icon: Crop,
  },
  {
    title: "Test the final version",
    description:
      "Scan your downloaded QR code using different smartphones before publishing or printing. Confirm that it opens the correct destination or displays the intended information.",
    icon: ScanLine,
  },
  {
    title: "Choose SVG for print",
    description:
      "Use SVG when preparing QR codes for business cards, posters, packaging, or other printed materials. Vector graphics can be resized without losing sharpness. PNG is convenient for digital use when exported at a suitable resolution.",
    icon: Layers,
  },
  {
    title: "Keep logos small",
    description:
      "Adding a logo can cover parts of the QR code pattern. Keep logos modest in size, avoid covering the three corner detection patterns, and test the finished code after customization.",
    icon: ImageOff,
  },
  {
    title: "Use only what you need",
    description:
      "Longer content generally produces denser QR codes. When possible, use a concise, stable URL or include only the necessary information. Consider the intended scanning distance and available printing space.",
    icon: QrCode,
  },
] satisfies readonly ToolContentCard[];

export const qrComparisonColumns = [
  { id: "static", title: "Static QR Code", highlighted: true },
  { id: "dynamic", title: "Dynamic QR Code" },
] satisfies readonly ToolComparisonColumn[];
export const qrComparisonRows = [
  {
    feature: "Editable destination",
    values: {
      static: "Cannot change the encoded content after creation",
      dynamic: "Destination can usually be updated",
    },
  },
  {
    feature: "Built-in scan tracking",
    values: {
      static: "Not included",
      dynamic: "Often available through the provider",
    },
  },
  {
    feature: "Redirect dependency",
    values: {
      static: "Not required",
      dynamic: "Typically requires a redirect service",
    },
  },
  {
    feature: "Expiration",
    values: {
      static: "No inherent expiration date",
      dynamic: "Depends on the redirect service",
    },
  },
  {
    feature: "Pricing",
    values: {
      static: "Free with Ask & Explore",
      dynamic: "Depends on the provider",
    },
  },
  {
    feature: "Best for",
    values: {
      static: "Stable links, contact details, Wi-Fi, and text",
      dynamic: "Changing campaigns and scan analytics",
    },
  },
] satisfies readonly ToolComparisonRow[];

// Add only published, relevant destinations. Empty sections are not rendered.
export const qrRelatedTools: readonly ToolRelatedItem[] = [];
export const qrRelatedGuides: readonly ToolRelatedItem[] = [];
