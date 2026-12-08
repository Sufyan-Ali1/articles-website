import type { ToolFaqItem } from "../tool-faq";

export const qrFaqItems: readonly ToolFaqItem[] = [
  {
    question: "Will my QR code expire?",
    answer: (
      <>
        <p>
          {
            "No. Static QR codes created with Ask & Explore do not have a built-in expiration date. They do not depend on an active subscription or an Ask & Explore redirect service."
          }
        </p>
        <p>
          {
            "However, if your QR code links to a website, document, or online resource, that destination must remain available. A QR code can still be scanned even if its linked website no longer works."
          }
        </p>
      </>
    ),
  },
  {
    question: "Can I edit the destination or track scans later?",
    answer: (
      <>
        <p>
          {
            "Our generator creates static QR codes, which store the supplied information directly in the code. Once generated, the encoded destination or information cannot be edited."
          }
        </p>
        <p>
          {
            "If you need to change the encoded URL, you must generate a new QR code. However, you can update the content of a website at the same URL without replacing its QR code."
          }
        </p>
        <p>
          {
            "Built-in scan tracking is not available. You can separately monitor visits to a linked website using your own website analytics, subject to applicable privacy requirements."
          }
        </p>
      </>
    ),
  },
  {
    question: "Which download format should I use?",
    answer: (
      <>
        <p>
          {
            "Choose PNG for websites, social media posts, presentations, and digital documents."
          }
        </p>
        <p>
          {
            "Choose SVG for business cards, posters, product packaging, and professional printing. SVG is a vector format that can be resized without losing image sharpness."
          }
        </p>
        <p>
          {
            "Regardless of the format, always test your QR code at its intended display or printing size."
          }
        </p>
      </>
    ),
  },
  {
    question: "Are my details uploaded or saved?",
    answer: (
      <>
        <p>
          {
            "Your QR code is generated locally in your browser. The information you enter and the logo you upload are not required to be sent to our servers to create your QR code."
          }
        </p>
        <p>
          {
            "Remember that anyone who can scan a QR code may be able to read the information encoded within it. Avoid including confidential information in publicly shared QR codes."
          }
        </p>
      </>
    ),
  },
  {
    question: "Why won't my QR code scan?",
    answer: (
      <>
        <p>
          {
            "Common reasons include insufficient color contrast, oversized logos, missing margins, low image resolution, distorted patterns, or a QR code that is too small for the intended scanning distance."
          }
        </p>
        <p>
          {
            "Try using a dark QR code on a white background, increasing its size, keeping a clear border, and reducing decorative elements. Test the downloaded file again before sharing it."
          }
        </p>
      </>
    ),
  },
  {
    question: "Can I add a logo to my QR code?",
    answer: (
      <>
        <p>
          {
            "Yes. Our custom QR code generator allows you to upload a logo and personalize your design."
          }
        </p>
        <p>
          {
            "You can create branded QR codes for business cards, marketing materials, restaurant menus, and product packaging. Keep your logo small enough to avoid covering important parts of the QR code, and always test the final image."
          }
        </p>
      </>
    ),
  },
  {
    question: "Is this QR code generator really free to use?",
    answer: (
      <>
        <p>
          {
            "Yes. You can create, customize, and download static QR codes in PNG or SVG format without creating an account or purchasing a subscription."
          }
        </p>
        <p>
          {
            "The generator supports eight QR code types for personal, educational, and business purposes."
          }
        </p>
      </>
    ),
  },
  {
    question: "Can I use these QR codes for my business?",
    answer: (
      <>
        <p>
          {
            "Yes. You can use generated QR codes for business websites, digital menus, marketing materials, product packaging, business cards, and customer communication."
          }
        </p>
        <p>
          {
            "Make sure you have permission to use any logos, images, or other content included in your QR code design, and comply with applicable laws and third-party service terms."
          }
        </p>
      </>
    ),
  },
  {
    question: "What is the difference between static and dynamic QR codes?",
    answer: (
      <>
        <p>
          {
            "Static QR codes contain fixed information that cannot be changed after generation. Dynamic QR codes typically use a managed redirect URL, allowing their destination to be updated without changing the printed code."
          }
        </p>
        <p>
          {
            "Static QR codes are useful when you want to share stable information without depending on a dedicated redirect service. Dynamic QR codes are useful for campaigns requiring editable destinations or scan analytics."
          }
        </p>
        <p>{"Ask & Explore currently generates static QR codes."}</p>
      </>
    ),
  },
  {
    question: "What size should I download for printing?",
    answer: (
      <>
        <p>
          {
            "There is no single printing size suitable for every QR code. The appropriate size depends on the amount of encoded information, the complexity of the QR pattern, printing quality, and intended scanning distance."
          }
        </p>
        <p>
          {
            "Choose SVG for scalable printing, maintain a clear margin around the code, and print a sample at the intended size. Test it using multiple smartphones before ordering printed materials in bulk."
          }
        </p>
      </>
    ),
  },
];
