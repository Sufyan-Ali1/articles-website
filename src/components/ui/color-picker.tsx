"use client";

import { useState, type PointerEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, ChevronDown, X } from "lucide-react";
import styles from "./color-picker.module.css";

type HSV = { h: number; s: number; v: number };
const presets = [
  "#000000",
  "#ffffff",
  "#0b1630",
  "#0865cc",
  "#365cf5",
  "#7c3aed",
  "#be185d",
  "#dc2626",
  "#c2410c",
  "#a16207",
  "#15803d",
  "#0f766e",
];
function normalizeHex(input: string) {
  const hex = input.trim().replace(/^#/, "");
  if (/^[\da-f]{6}$/i.test(hex)) return `#${hex.toLowerCase()}`;
  if (/^[\da-f]{3}$/i.test(hex))
    return `#${[...hex]
      .map((c) => c + c)
      .join("")
      .toLowerCase()}`;
  return null;
}
function toHSV(hex: string): HSV {
  const [r, g, b] = [1, 3, 5].map(
    (offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255,
  );
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    delta = max - min;
  const hue =
    delta === 0
      ? 0
      : max === r
        ? ((g - b) / delta) % 6
        : max === g
          ? (b - r) / delta + 2
          : (r - g) / delta + 4;
  return { h: (hue * 60 + 360) % 360, s: max === 0 ? 0 : delta / max, v: max };
}
function toHex({ h, s, v }: HSV) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}
function HexInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const hex = normalizeHex(draft ?? value);
    if (hex) onChange(hex);
    setDraft(null);
  };
  return (
    <input
      id={id}
      data-color-hex="true"
      className={styles.hex}
      aria-label={label}
      value={draft ?? value.toUpperCase()}
      type="text"
      spellCheck={false}
      autoComplete="off"
      maxLength={7}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        if (/^#?[\da-f]{6}$/i.test(text)) onChange(normalizeHex(text)!);
      }}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        }
      }}
    />
  );
}
function ColorPanel({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [hsv, setHSV] = useState(() => toHSV(value));
  const update = (next: HSV) => {
    setHSV(next);
    onChange(toHex(next));
  };
  const select = (hex: string) => {
    setHSV(toHSV(hex));
    onChange(hex);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    update({
      ...hsv,
      s: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      v: 1 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    });
  };
  return (
    <>
      <div
        className={styles.spectrum}
        style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
        role="group"
        aria-label="Color spectrum"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          move(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            move(event);
        }}
      >
        <span
          className={styles.cursor}
          style={{
            left: `${hsv.s * 100}%`,
            top: `${(1 - hsv.v) * 100}%`,
            background: value,
          }}
        />
      </div>
      <div className={styles.sliders}>
        <label>
          Hue
          <input
            className={styles.hue}
            type="range"
            min={0}
            max={359}
            value={Math.round(hsv.h)}
            onChange={(event) =>
              update({ ...hsv, h: Number(event.target.value) })
            }
          />
        </label>
        <label>
          Saturation
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(hsv.s * 100)}
            onChange={(event) =>
              update({ ...hsv, s: Number(event.target.value) / 100 })
            }
          />
        </label>
        <label>
          Brightness
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(hsv.v * 100)}
            onChange={(event) =>
              update({ ...hsv, v: Number(event.target.value) / 100 })
            }
          />
        </label>
      </div>
      <div className={styles.valueRow}>
        <span className={styles.preview} style={{ background: value }} />
        <label htmlFor={`${id}-dialog-hex`}>HEX</label>
        <HexInput
          id={`${id}-dialog-hex`}
          label={`${label} hex value`}
          value={value}
          onChange={select}
        />
      </div>
      <p className={styles.paletteLabel}>Quick colors</p>
      <div className={styles.palette}>
        {presets.map((hex) => (
          <button
            key={hex}
            type="button"
            style={{
              background: hex,
              color:
                toHSV(hex).v > 0.8 && toHSV(hex).s < 0.3 ? "#0b1630" : "#fff",
            }}
            aria-label={`Choose ${hex.toUpperCase()}`}
            aria-pressed={value.toLowerCase() === hex}
            onClick={() => select(hex)}
          >
            {value.toLowerCase() === hex && (
              <Check size={17} aria-hidden="true" />
            )}
          </button>
        ))}
      </div>
    </>
  );
}

export function ColorPicker({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Dialog.Root>
      <div className={styles.control}>
        <Dialog.Trigger asChild>
          <button
            className={styles.trigger}
            type="button"
            aria-label={`Choose ${label.toLowerCase()}`}
          >
            <span className={styles.swatch} style={{ background: value }} />
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        </Dialog.Trigger>
        <HexInput id={id} label={label} value={value} onChange={onChange} />
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.dialog}>
          <header className={styles.header}>
            <div>
              <Dialog.Title className={styles.title}>{label}</Dialog.Title>
              <Dialog.Description className={styles.description}>
                Choose a shade or enter a hex code.
              </Dialog.Description>
            </div>
            <Dialog.Close
              className={styles.close}
              aria-label="Close color picker"
            >
              <X size={18} aria-hidden="true" />
            </Dialog.Close>
          </header>
          <ColorPanel id={id} label={label} value={value} onChange={onChange} />
          <Dialog.Close className={styles.done}>Done</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
