import { ColorPicker } from "@/components/ui/color-picker";
import { QrCode } from "lucide-react";
import {
  FRAME_STYLES,
  hasFrameLabel,
  type QRFrameStyle,
} from "@/tools/utility-tools/qr-code-generate/frames";
import type { QRController } from "@/tools/utility-tools/qr-code-generate/use-qr-generator";
import styles from "./qr-generator.module.css";

function FrameThumbnail({ frame }: { frame: QRFrameStyle }) {
  const label = hasFrameLabel(frame);
  return (
    <svg viewBox="0 0 72 72" width="58" height="58" aria-hidden="true">
      {frame === "outline" && (
        <rect
          x="8"
          y="8"
          width="56"
          height="56"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      )}
      {frame === "rounded" && (
        <rect
          x="8"
          y="8"
          width="56"
          height="56"
          rx="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      )}
      {frame === "corners" && (
        <path
          d="M8 23V8h15M49 8h15v15M64 49v15H49M23 64H8V49"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
      {label && (
        <>
          <rect
            x="8"
            y="8"
            width="56"
            height="56"
            rx="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect
            x="8"
            y={frame === "label-top" ? 8 : 53}
            width="56"
            height="11"
            rx="2"
            fill="currentColor"
          />
          <path
            d={`M25 ${frame === "label-top" ? 13.5 : 58.5}h22`}
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}
      <QrCode
        x={label ? 21 : 18}
        y={frame === "label-top" ? 23 : label ? 17 : 18}
        width={label ? 30 : 36}
        height={label ? 30 : 36}
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function QRFramePicker({ tool }: { tool: QRController }) {
  return (
    <fieldset className={styles.designFieldset}>
      <legend>Frame</legend>
      <p className={styles.designHint}>
        Give your code a border or a short call to action.
      </p>
      <div className={styles.frameGrid}>
        {FRAME_STYLES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-label={id === "none" ? "No frame" : `${label} frame`}
            aria-pressed={tool.design.frame === id}
            onClick={() => tool.updateDesign({ frame: id })}
          >
            <FrameThumbnail frame={id} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      {tool.design.frame !== "none" && (
        <div className={styles.frameControls}>
          <div className={styles.field}>
            <label htmlFor="qr-frame-color">Frame color</label>
            <ColorPicker
              id="qr-frame-color"
              label="Frame color"
              value={tool.design.frame_color}
              onChange={(value) => tool.updateDesign({ frame_color: value })}
            />
          </div>
          {hasFrameLabel(tool.design.frame) && (
            <div className={styles.field}>
              <label htmlFor="qr-frame-text">Frame caption</label>
              <input
                id="qr-frame-text"
                type="text"
                maxLength={24}
                value={tool.design.frame_text}
                placeholder="SCAN ME"
                onChange={(event) =>
                  tool.updateDesign({ frame_text: event.target.value })
                }
                autoComplete="off"
              />
              <p className={styles.help}>
                Up to 24 characters. Caption stays in your browser.
              </p>
            </div>
          )}
        </div>
      )}
    </fieldset>
  );
}
