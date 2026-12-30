export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
const supportedMimeTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);

export function isSupportedDocument(mime: string, bytes: Uint8Array): boolean {
  if (!supportedMimeTypes.has(mime)) return false;
  if (mime === "application/pdf") return new TextDecoder().decode(bytes.subarray(0, 5)) === "%PDF-";
  if (mime === "image/png") {
    return bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}
