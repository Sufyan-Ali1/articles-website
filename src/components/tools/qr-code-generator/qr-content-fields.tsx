import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { QRController } from "@/tools/utility-tools/qr-code-generate/use-qr-generator";
import type { QRValues } from "@/tools/utility-tools/qr-code-generate/types";
import styles from "./qr-generator.module.css";

type TextField = Exclude<keyof QRValues, "hidden" | "security">;
export function QRContentFields({ tool }: { tool: QRController }) {
  const [showPassword, setShowPassword] = useState(false);
  const field = (
    name: TextField,
    label: string,
    placeholder = "",
    options: {
      multiline?: boolean;
      required?: boolean;
      type?: string;
      maxLength?: number;
    } = {},
  ) => {
    const id = `qr-${name}`;
    const props = {
      id,
      // Omit submission names so a native fallback cannot serialize private QR content.
      value: tool.values[name],
      placeholder,
      maxLength: options.maxLength ?? 500,
      required: options.required,
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => tool.updateValue(name, event.target.value),
      autoComplete: "off",
      spellCheck: false,
      "aria-describedby": tool.error ? "qr-error" : undefined,
    };
    return (
      <div className={styles.field}>
        <label htmlFor={id}>
          {label}
          {options.required && <span aria-hidden="true"> *</span>}
        </label>
        {options.multiline ? (
          <textarea {...props} rows={4} />
        ) : (
          <input {...props} type={options.type ?? "text"} />
        )}
      </div>
    );
  };
  const phone = () => (
    <>
      {field("phone", "Phone number", "+1 202 555 0123", {
        type: "tel",
        required: true,
      })}
      <p className={styles.help}>
        Include the + country code. Spaces, parentheses, and hyphens are
        accepted.
      </p>
    </>
  );
  return (
    <div className={styles.contentFields}>
      {tool.type === "url" && (
        <>
          {field("url", "Website address", "https://example.com", {
            required: true,
          })}
          <p className={styles.help}>
            HTTP and HTTPS links are supported. We automatically add https:// if
            you leave it out.
          </p>
        </>
      )}
      {tool.type === "text" && (
        <>
          {field("text", "Your text", "Enter the text you want to share…", {
            required: true,
            multiline: true,
            maxLength: 2000,
          })}
          <p className={styles.help}>
            {tool.values.text.length.toLocaleString()} / 2,000 characters.
            Longer text creates denser codes.
          </p>
        </>
      )}
      {tool.type === "wifi" && (
        <>
          {field("ssid", "Network name (SSID)", "Your Wi-Fi network", {
            required: true,
            maxLength: 32,
          })}
          <div className={styles.field}>
            <label htmlFor="qr-security">Security</label>
            <select
              id="qr-security"
              value={tool.values.security}
              onChange={(event) =>
                tool.updateValue(
                  "security",
                  event.target.value as QRValues["security"],
                )
              }
            >
              <option value="WPA">WPA / WPA2 Personal</option>
              <option value="WEP">WEP</option>
              <option value="nopass">Open network (no password)</option>
            </select>
          </div>
          {tool.values.security !== "nopass" && (
            <div className={styles.passwordField}>
              {field(
                "password",
                "Network password",
                "Enter your Wi-Fi password",
                {
                  required: true,
                  type: showPassword ? "text" : "password",
                  maxLength: 128,
                },
              )}
              <button
                type="button"
                className={styles.reveal}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword
                    ? "Hide network password"
                    : "Show network password"
                }
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          )}
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={tool.values.hidden}
              onChange={(event) =>
                tool.updateValue("hidden", event.target.checked)
              }
            />
            Hidden network
          </label>
          <p className={styles.help}>
            Anyone with this QR code can read its network details. Share it with
            people you trust. Enterprise Wi-Fi is not supported.
          </p>
        </>
      )}
      {tool.type === "contact" && (
        <>
          <div className={styles.fieldRow}>
            {field("firstName", "First name", "Jane")}
            {field("lastName", "Last name", "Smith")}
          </div>
          <p className={styles.help}>
            Enter at least a first or last name. Other contact details are
            optional.
          </p>
          {field("organization", "Organization", "Company or organization")}
          <div className={styles.fieldRow}>
            {field("contactPhone", "Contact phone", "+1 202 555 0123", {
              type: "tel",
            })}
            {field("contactEmail", "Contact email", "jane@example.com", {
              type: "email",
            })}
          </div>
          {field("website", "Contact website", "https://example.com")}
          {field(
            "address",
            "Address",
            "Street, city, region, postal code, country",
          )}
        </>
      )}
      {tool.type === "email" && (
        <>
          {field("email", "Recipient email", "hello@example.com", {
            type: "email",
            required: true,
          })}
          {field("subject", "Subject", "What’s the email about?")}
          {field("message", "Email message", "Write an optional message…", {
            multiline: true,
            maxLength: 1500,
          })}
        </>
      )}
      {tool.type === "phone" && phone()}
      {(tool.type === "sms" || tool.type === "whatsapp") && (
        <>
          {phone()}
          {field(
            "message",
            tool.type === "sms" ? "SMS message" : "WhatsApp message",
            "Write an optional message…",
            { multiline: true, maxLength: 1500 },
          )}
        </>
      )}
    </div>
  );
}
