"use client";

import { useEffect, useRef, useState } from "react";
import { trackQREvent } from "./analytics";
import { DEFAULT_SETTINGS, EMPTY_VALUES } from "./config";
import { encodeQR } from "./encode";
import { downloadQR } from "./export";
import { DEFAULT_DESIGN, type QRDesign } from "./frames";
import type { BuiltinLogoId } from "./builtin-logos";
import { generateQR } from "./generate";
import { loadLogo } from "./logo";
import {
  QRToolError,
  type ExportFormat,
  type QRGeneration,
  type QRLogo,
  type QRResult,
  type QRSettings,
  type QRType,
  type QRValues,
} from "./types";

const messageFor = (error: unknown) =>
  error instanceof QRToolError
    ? error.message
    : "The QR code could not be prepared. Please try again.";
export function useQRGenerator(analyticsEnabled = false) {
  const track = (event: Parameters<typeof trackQREvent>[0]) =>
    trackQREvent(event, analyticsEnabled);
  const [type, setType] = useState<QRType>("url");
  const [values, setValues] = useState<QRValues>({ ...EMPTY_VALUES });
  const [settings, setSettings] = useState<QRSettings>({ ...DEFAULT_SETTINGS });
  const [logo, setLogo] = useState<QRLogo | null>(null);
  const [design, setDesign] = useState<QRDesign>({ ...DEFAULT_DESIGN });
  const [preview, setPreview] = useState<{
    key: string;
    result: QRResult | null;
    error: string;
  }>({ key: "", result: null, error: "" });
  const [generated, setGenerated] = useState<QRGeneration | null>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [logoLoading, setLogoLoading] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const opened = useRef(false),
    logoRequest = useRef({ version: 0 });
  const key = JSON.stringify([
    type,
    values,
    settings,
    design,
    logo?.builtin ?? logo?.dataUrl,
  ]);
  const finalized = generated?.fingerprint === key ? generated : null;
  const currentPreview =
    finalized ?? (preview.key === key ? preview.result : null);
  const error =
    actionError || (showValidation && preview.key === key ? preview.error : "");

  useEffect(() => {
    if (!opened.current) {
      opened.current = true;
      trackQREvent({ action: "opened" }, analyticsEnabled);
    }
    const requests = logoRequest.current;
    return () => {
      requests.version++;
    };
  }, [analyticsEnabled]);
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setPreview({
          key,
          result: generateQR(encodeQR(type, values), settings, logo, design),
          error: "",
        });
      } catch (error) {
        setPreview({ key, result: null, error: messageFor(error) });
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [type, values, settings, logo, design, key]);

  const edited = () => {
    setNotice("");
    setActionError("");
    setShowValidation(true);
  };
  const selectType = (next: QRType) => {
    setType(next);
    setNotice("");
    setActionError("");
    setShowValidation(false);
  };
  const updateValue = <K extends keyof QRValues>(
    field: K,
    value: QRValues[K],
  ) => {
    edited();
    setValues((current) => ({ ...current, [field]: value }));
  };
  const updateSettings = (patch: Partial<QRSettings>) => {
    edited();
    setSettings((current) => ({
      ...current,
      ...patch,
      has_logo: Boolean(logo),
      error_correction: logo
        ? "H"
        : (patch.error_correction ?? current.error_correction),
    }));
  };
  const updateDesign = (patch: Partial<QRDesign>) => {
    edited();
    setDesign((current) => ({ ...current, ...patch }));
  };
  const selectBuiltinLogo = (id: BuiltinLogoId | null) => {
    logoRequest.current.version++;
    setLogoLoading(false);
    setLogo(id ? { builtin: id, width: 24, height: 24 } : null);
    setSettings((current) => ({
      ...current,
      has_logo: Boolean(id),
      error_correction: id ? "H" : current.error_correction,
    }));
    edited();
  };
  const generate = (): "content" | "customize" | null => {
    let errorTab: "content" | "customize" = "content";
    const started = performance.now(),
      operationId = crypto.randomUUID();
    setShowValidation(true);
    setNotice("");
    setActionError("");
    try {
      const payload = encodeQR(type, values);
      errorTab = "customize";
      const result = generateQR(payload, settings, logo, design);
      setGenerated({ ...result, operationId, type, fingerprint: key });
      setNotice(
        "Your QR code is ready. Download it below and test it with your phone.",
      );
      track({
        action: "generated",
        operation_id: operationId,
        qr_type: type,
        settings: result.settings,
        duration_ms: Math.round(performance.now() - started),
      });
      return null;
    } catch (error) {
      setGenerated(null);
      setActionError(messageFor(error));
      track({
        action: "failed",
        operation_id: operationId,
        qr_type: type,
        error_code:
          error instanceof QRToolError ? error.code : "generation_failed",
        duration_ms: Math.round(performance.now() - started),
      });
      return errorTab;
    }
  };
  const download = async (format: ExportFormat) => {
    if (!finalized || busy) return;
    const snapshot = finalized;
    setBusy(true);
    setActionError("");
    track({
      action: "download_clicked",
      operation_id: snapshot.operationId,
      qr_type: snapshot.type,
      settings: snapshot.settings,
      download_format: format,
    });
    try {
      await downloadQR(snapshot, format);
    } catch {
      setActionError(
        "The download could not be prepared. Try again or choose the other format.",
      );
      track({
        action: "failed",
        operation_id: snapshot.operationId,
        qr_type: snapshot.type,
        error_code: "download_failed",
      });
    } finally {
      setBusy(false);
    }
  };
  const uploadLogo = async (file: File) => {
    const request = ++logoRequest.current.version;
    setLogoLoading(true);
    setActionError("");
    setNotice("");
    try {
      const next = await loadLogo(file);
      if (request !== logoRequest.current.version) return;
      setLogo(next);
      setSettings((current) => ({
        ...current,
        error_correction: "H",
        has_logo: true,
      }));
      setShowValidation(true);
    } catch (error) {
      if (request !== logoRequest.current.version) return;
      setActionError(messageFor(error));
      track({
        action: "failed",
        operation_id: crypto.randomUUID(),
        qr_type: type,
        error_code: "logo_invalid",
      });
    } finally {
      if (request === logoRequest.current.version) setLogoLoading(false);
    }
  };
  const removeLogo = () => {
    logoRequest.current.version++;
    setLogo(null);
    setLogoLoading(false);
    setSettings((current) => ({ ...current, has_logo: false }));
    edited();
  };
  const resetAppearance = () => {
    logoRequest.current.version++;
    setLogoLoading(false);
    setLogo(null);
    setSettings({ ...DEFAULT_SETTINGS });
    setDesign({ ...DEFAULT_DESIGN });
    edited();
  };
  const clear = () => {
    logoRequest.current.version++;
    setLogoLoading(false);
    setLogo(null);
    setValues({ ...EMPTY_VALUES });
    setSettings({ ...DEFAULT_SETTINGS });
    setDesign({ ...DEFAULT_DESIGN });
    setGenerated(null);
    setActionError("");
    setNotice("");
    setShowValidation(false);
  };
  return {
    type,
    values,
    settings,
    design,
    logo,
    preview: currentPreview,
    finalized,
    error,
    notice,
    busy,
    logoLoading,
    hasPreviousGeneration: Boolean(generated),
    selectType,
    updateValue,
    updateSettings,
    updateDesign,
    selectBuiltinLogo,
    generate,
    download,
    uploadLogo,
    removeLogo,
    resetAppearance,
    clear,
  };
}
export type QRController = ReturnType<typeof useQRGenerator>;
