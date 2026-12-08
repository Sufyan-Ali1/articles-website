import {
  Globe,
  Type,
  Wifi,
  ContactRound,
  Mail,
  Phone,
  MessageSquare,
  MessageCircle,
} from "lucide-react";
import { QR_TYPES } from "@/tools/utility-tools/qr-code-generate/config";
import type { QRType } from "@/tools/utility-tools/qr-code-generate/types";
import styles from "./qr-generator.module.css";
const icons = {
  url: Globe,
  text: Type,
  wifi: Wifi,
  contact: ContactRound,
  email: Mail,
  phone: Phone,
  sms: MessageSquare,
  whatsapp: MessageCircle,
};
export function QRTypePicker({
  selected,
  onSelect,
}: {
  selected: QRType;
  onSelect: (type: QRType) => void;
}) {
  return (
    <div className={styles.typeGrid} role="group" aria-label="QR code type">
      {QR_TYPES.map(({ id, label }) => {
        const Icon = icons[id];
        return (
          <button
            type="button"
            key={id}
            aria-pressed={selected === id}
            onClick={() => onSelect(id)}
          >
            <Icon size={20} aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
