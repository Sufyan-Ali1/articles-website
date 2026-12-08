import {
  Crop,
  Image as ImageIcon,
  ImageOff,
  Layers,
  Link,
  Maximize2,
  Minimize2,
  QrCode,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import type { ToolIconName } from "@/lib/tools/types";

const icons: Record<ToolIconName, LucideIcon> = {
  image: ImageIcon,
  layers: Layers,
  compress: Minimize2,
  convert: RefreshCw,
  resize: Maximize2,
  crop: Crop,
  background: ImageOff,
  link: Link,
  qr: QrCode,
};

export function ToolIcon({
  name,
  size = 32,
}: {
  name: ToolIconName;
  size?: number;
}) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={1.9} aria-hidden="true" />;
}
