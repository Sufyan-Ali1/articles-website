import { z } from "zod";
import { QRToolError, type QRType, type QRValues } from "./types";

const invalid = (message: string): never => {
  throw new QRToolError("invalid_input", message);
};
function singleLine(value: string, label: string, required = false) {
  const text = value.trim();
  if (/[\r\n\x00-\x1f\x7f]/.test(text))
    invalid(`${label} must be on one line.`);
  if (required && !text) invalid(`Enter ${label.toLowerCase()}.`);
  if (text.length > 500) invalid(`${label} is too long.`);
  return text;
}
function website(value: string) {
  const text = singleLine(value, "Website address", true);
  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`,
    );
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      !url.hostname
    )
      return invalid(
        "Enter an HTTP or HTTPS website address without login credentials.",
      );
    return url.href;
  } catch {
    return invalid(
      "Enter a valid website address, such as https://example.com.",
    );
  }
}
function phone(value: string) {
  const text = singleLine(value, "Phone number", true);
  if (!/^\+[\d ()-]+$/.test(text))
    return invalid("Include a country code, for example +1 202 555 0123.");
  const normalized = text.replace(/[ ()-]/g, "");
  if (!/^\+[1-9]\d{6,14}$/.test(normalized))
    return invalid("Enter a phone number with 7–15 digits and a country code.");
  return normalized;
}
function email(value: string) {
  const text = singleLine(value, "Email address", true);
  if (!z.email().safeParse(text).success || /[?&#]/.test(text))
    return invalid("Enter a valid email address.");
  return text;
}
export const escapeWifi = (value: string) =>
  value.replace(/[\\;,:\"]/g, "\\$&");
export const escapeVCard = (value: string) =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
function foldVCard(line: string) {
  let result = "",
    bytes = 0;
  for (const char of line) {
    const length = new TextEncoder().encode(char).length;
    if (bytes + length > 75) {
      result += "\r\n ";
      bytes = 1;
    }
    result += char;
    bytes += length;
  }
  return result;
}

export function encodeQR(type: QRType, values: QRValues): string {
  let result: string;
  switch (type) {
    case "url":
      result = website(values.url);
      break;
    case "text":
      if (!values.text.trim()) invalid("Enter the text you want to share.");
      result = values.text;
      break;
    case "wifi": {
      if (
        !values.ssid ||
        new TextEncoder().encode(values.ssid).length > 32 ||
        /[\x00-\x1f\x7f]/.test(values.ssid)
      )
        invalid(
          "Enter a network name of 1–32 UTF-8 bytes without control characters.",
        );
      if (!["WPA", "WEP", "nopass"].includes(values.security))
        invalid("Select a supported Wi-Fi security type.");
      if (values.security !== "nopass" && !values.password)
        invalid("Enter the network password.");
      if (
        values.security === "WPA" &&
        !(
          /^[\da-f]{64}$/i.test(values.password) ||
          (new TextEncoder().encode(values.password).length >= 8 &&
            new TextEncoder().encode(values.password).length <= 63)
        )
      )
        invalid(
          "WPA/WPA2 passwords need 8–63 bytes, or a 64-digit hexadecimal key.",
        );
      if (
        values.security === "WEP" &&
        !(
          /^[\x20-\x7e]{5}$|^[\x20-\x7e]{13}$/.test(values.password) ||
          /^(?:[\da-f]{10}|[\da-f]{26})$/i.test(values.password)
        )
      )
        invalid(
          "WEP keys need 5 or 13 ASCII characters, or 10 or 26 hexadecimal digits.",
        );
      if (/[\x00-\x1f\x7f]/.test(values.password))
        invalid("The Wi-Fi password must not contain control characters.");
      result = `WIFI:T:${values.security};S:${escapeWifi(values.ssid)};${values.security === "nopass" ? "" : `P:${escapeWifi(values.password)};`}H:${values.hidden ? "true" : "false"};;`;
      break;
    }
    case "contact": {
      const first = singleLine(values.firstName, "First name"),
        last = singleLine(values.lastName, "Last name");
      if (!first && !last)
        invalid("Enter a first or last name for this contact.");
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVCard(last)};${escapeVCard(first)};;;`,
        `FN:${escapeVCard([first, last].filter(Boolean).join(" "))}`,
      ];
      if (values.organization.trim())
        lines.push(
          `ORG:${escapeVCard(singleLine(values.organization, "Organization"))}`,
        );
      if (values.contactPhone.trim())
        lines.push(`TEL;TYPE=CELL:${phone(values.contactPhone)}`);
      if (values.contactEmail.trim())
        lines.push(`EMAIL:${escapeVCard(email(values.contactEmail))}`);
      if (values.website.trim())
        lines.push(`URL:${escapeVCard(website(values.website))}`);
      if (values.address.trim())
        lines.push(
          `ADR;TYPE=WORK:;;${escapeVCard(singleLine(values.address, "Address"))};;;;`,
        );
      lines.push("END:VCARD");
      result = lines.map(foldVCard).join("\r\n");
      break;
    }
    case "email": {
      const recipient = email(values.email),
        subject = singleLine(values.subject, "Subject");
      const query = [
        `subject=${encodeURIComponent(subject)}`,
        `body=${encodeURIComponent(values.message)}`,
      ].join("&");
      result = `mailto:${encodeURIComponent(recipient)}?${query}`;
      break;
    }
    case "phone":
      result = `tel:${phone(values.phone)}`;
      break;
    case "sms":
      result = `sms:${phone(values.phone)}?body=${encodeURIComponent(values.message)}`;
      break;
    case "whatsapp":
      result = `https://wa.me/${phone(values.phone).slice(1)}${values.message ? `?text=${encodeURIComponent(values.message)}` : ""}`;
      break;
    default:
      return invalid("Choose a supported QR code type.");
  }
  if (new TextEncoder().encode(result).length > 2953)
    throw new QRToolError(
      "capacity_exceeded",
      "This content is too long for a QR code. Shorten it and try again.",
    );
  return result;
}
