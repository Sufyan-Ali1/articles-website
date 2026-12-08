import type { ToolsCatalog } from "./types";

// Keep content separate from rendering. New tools/categories automatically appear
// in the directory, category filters and search without changing the components.
export const toolsCatalog: ToolsCatalog = {
  categories: [
    {
      id: "images",
      title: "Image Tools",
      description:
        "Edit, convert, resize, and optimize your images with easy-to-use tools.",
      icon: "image",
      viewLabel: "View all image tools",
    },
    {
      id: "utilities",
      title: "Utilities",
      description: "Handy online tools to simplify common tasks and save time.",
      icon: "layers",
      viewLabel: "View all utility tools",
      layout: "wide",
    },
  ],
  tools: [
    {
      id: "image-compressor",
      categoryId: "images",
      name: "Image Compressor",
      description: "Reduce image file size without unnecessary quality loss.",
      icon: "compress",
      tone: "mint",
      status: "coming-soon",
      keywords: ["optimize", "compression"],
    },
    {
      id: "image-converter",
      categoryId: "images",
      name: "Image Converter",
      description:
        "Convert images between popular formats like JPG, PNG, WebP, and more.",
      icon: "convert",
      tone: "blue",
      status: "coming-soon",
      keywords: ["jpeg", "conversion"],
    },
    {
      id: "image-resizer",
      categoryId: "images",
      name: "Image Resizer",
      description: "Resize your images to custom dimensions or preset sizes.",
      icon: "resize",
      tone: "violet",
      status: "coming-soon",
    },
    {
      id: "image-cropper",
      categoryId: "images",
      name: "Image Cropper",
      description: "Crop images to the size and aspect ratio you need.",
      icon: "crop",
      tone: "orange",
      status: "coming-soon",
    },
    {
      id: "background-remover",
      categoryId: "images",
      name: "Background Remover",
      description:
        "Remove the background from your images and get a clean, transparent result.",
      icon: "background",
      tone: "rose",
      status: "coming-soon",
      keywords: ["transparent", "cutout"],
    },
    {
      id: "url-shortener",
      categoryId: "utilities",
      name: "URL Shortener",
      description: "Create short, shareable links from long URLs in seconds.",
      icon: "link",
      tone: "sky",
      status: "coming-soon",
    },
    {
      id: "qr-code-generator",
      categoryId: "utilities",
      name: "QR Code Generator",
      description:
        "Generate QR codes for URLs, text, Wi-Fi, and more, with instant download.",
      icon: "qr",
      tone: "violet",
      status: "available",
      href: "/tools/qr-code-generator",
      keywords: ["wifi", "vcard", "contact", "whatsapp", "sms"],
    },
  ],
};
