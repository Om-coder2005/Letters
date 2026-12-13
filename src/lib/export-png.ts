"use client";

import { toPng } from "html-to-image";

/**
 * Fetches an image URL and converts it to a data URL so html-to-image
 * never encounters cross-origin tainted-canvas errors with signed URLs.
 * Returns null if the image fails to load so exports can degrade gracefully.
 */
export async function resolveExportImageDataUrl(
  src?: string
): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith("data:")) return src;

  try {
    const response = await fetch(src, { mode: "cors", credentials: "omit" });
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function waitForNodeImages(node: HTMLElement): Promise<void> {
  const images = Array.from(node.querySelectorAll("img"));
  await Promise.all(
    images.map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        });
      }
      if (typeof img.decode === "function") {
        await img.decode().catch(() => undefined);
      }
    })
  );
}

/**
 * Renders a fixed-dimension DOM node to a PNG data URL after ensuring
 * all web fonts and images are fully loaded.
 */
export async function renderNodeToPng(
  node: HTMLElement,
  width: number,
  height: number
): Promise<string> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  await waitForNodeImages(node);

  return toPng(node, {
    width,
    height,
    pixelRatio: 1,
    cacheBust: false,
    backgroundColor: "#FAF6EE",
  });
}

export function downloadPngDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export function isMobileFileShareSupported(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  );
}

export async function sharePngDataUrl(
  dataUrl: string,
  filename: string,
  title: string
): Promise<"shared" | "unsupported" | "cancelled"> {
  if (!isMobileFileShareSupported()) {
    return "unsupported";
  }

  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const file = new File([blob], filename, { type: "image/png" });

  if (!navigator.canShare({ files: [file] })) {
    return "unsupported";
  }

  try {
    await navigator.share({
      title,
      files: [file],
    });
    return "shared";
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return "cancelled";
    }
    return "unsupported";
  }
}
