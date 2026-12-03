export interface MetadataEntry {
  tag: string;
  value: string;
  group: "Camera" | "Capture" | "Dates" | "GPS" | "Image" | "Other";
}

export interface GpsCoordinates {
  latitude: number;
  longitude: number;
  altitude?: number;
}

export interface ParsedMetadata {
  format: "JPEG" | "PNG" | "WebP" | "Unknown";
  entries: MetadataEntry[];
  gps: GpsCoordinates | null;
  hasXmpOrIptc: boolean;
  warnings: string[];
}

const IFD0_TAGS: Record<number, { name: string; group: MetadataEntry["group"] }> = {
  0x010e: { name: "Description", group: "Other" },
  0x010f: { name: "Camera Make", group: "Camera" },
  0x0110: { name: "Camera Model", group: "Camera" },
  0x0112: { name: "Orientation", group: "Image" },
  0x011a: { name: "X Resolution", group: "Image" },
  0x011b: { name: "Y Resolution", group: "Image" },
  0x0131: { name: "Software", group: "Camera" },
  0x0132: { name: "Modified Date", group: "Dates" },
  0x013b: { name: "Artist / Author", group: "Other" },
  0x8298: { name: "Copyright", group: "Other" },
};

const EXIF_TAGS: Record<number, { name: string; group: MetadataEntry["group"] }> = {
  0x829a: { name: "Exposure Time", group: "Capture" },
  0x829d: { name: "Aperture (F-Number)", group: "Capture" },
  0x8827: { name: "ISO", group: "Capture" },
  0x9003: { name: "Date Taken", group: "Dates" },
  0x9004: { name: "Date Digitized", group: "Dates" },
  0x9201: { name: "Shutter Speed", group: "Capture" },
  0x9204: { name: "Exposure Bias", group: "Capture" },
  0x9209: { name: "Flash", group: "Capture" },
  0x920a: { name: "Focal Length", group: "Capture" },
  0xa002: { name: "Pixel Width", group: "Image" },
  0xa003: { name: "Pixel Height", group: "Image" },
  0xa403: { name: "White Balance", group: "Capture" },
  0xa405: { name: "Focal Length (35mm)", group: "Capture" },
  0xa433: { name: "Lens Make", group: "Camera" },
  0xa434: { name: "Lens Model", group: "Camera" },
};

const ORIENTATION_MAP: Record<number, string> = {
  1: "Normal (1)",
  2: "Mirrored horizontal (2)",
  3: "Rotated 180° (3)",
  4: "Mirrored vertical (4)",
  5: "Mirrored & rotated 90° CCW (5)",
  6: "Rotated 90° CW (6)",
  7: "Mirrored & rotated 90° CW (7)",
  8: "Rotated 90° CCW (8)",
};

const TYPE_SIZES: Record<number, number> = {
  1: 1, // BYTE
  2: 1, // ASCII
  3: 2, // SHORT
  4: 4, // LONG
  5: 8, // RATIONAL
  7: 1, // UNDEFINED
  9: 4, // SLONG
  10: 8, // SRATIONAL
};

function readString(view: DataView, offset: number, length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    if (offset + i >= view.byteLength) break;
    const code = view.getUint8(offset + i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

function readTagValue(
  view: DataView,
  tiffStart: number,
  entryOffset: number,
  littleEndian: boolean
): string | number | number[] | null {
  const type = view.getUint16(entryOffset + 2, littleEndian);
  const count = view.getUint32(entryOffset + 4, littleEndian);
  const typeSize = TYPE_SIZES[type];
  if (!typeSize || count === 0) return null;

  const totalBytes = typeSize * count;
  const valueOffset =
    totalBytes <= 4
      ? entryOffset + 8
      : tiffStart + view.getUint32(entryOffset + 8, littleEndian);

  if (valueOffset < 0 || valueOffset + totalBytes > view.byteLength) {
    return null;
  }

  if (type === 2) {
    return readString(view, valueOffset, count);
  }

  if (type === 3) {
    if (count === 1) return view.getUint16(valueOffset, littleEndian);
    const arr: number[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(view.getUint16(valueOffset + i * 2, littleEndian));
    }
    return arr;
  }

  if (type === 4) {
    if (count === 1) return view.getUint32(valueOffset, littleEndian);
    const arr: number[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(view.getUint32(valueOffset + i * 4, littleEndian));
    }
    return arr;
  }

  if (type === 5 || type === 10) {
    const readNum = (off: number) =>
      type === 5
        ? view.getUint32(off, littleEndian)
        : view.getInt32(off, littleEndian);

    if (count === 1) {
      const num = readNum(valueOffset);
      const den = readNum(valueOffset + 4);
      return den === 0 ? 0 : num / den;
    }
    const arr: number[] = [];
    for (let i = 0; i < count; i++) {
      const num = readNum(valueOffset + i * 8);
      const den = readNum(valueOffset + i * 8 + 4);
      arr.push(den === 0 ? 0 : num / den);
    }
    return arr;
  }

  return null;
}

function formatTagValue(tagId: number, raw: string | number | number[]): string {
  if (Array.isArray(raw)) {
    return raw.map((n) => Number(n.toFixed(4))).join(", ");
  }
  if (typeof raw === "string") return raw;

  if (tagId === 0x0112) {
    return ORIENTATION_MAP[raw] ?? String(raw);
  }
  if (tagId === 0x829a) {
    if (raw > 0 && raw < 1) {
      return `1/${Math.round(1 / raw)} s`;
    }
    return `${Number(raw.toFixed(2))} s`;
  }
  if (tagId === 0x829d) {
    return `f/${Number(raw.toFixed(1))}`;
  }
  if (tagId === 0x920a || tagId === 0xa405) {
    return `${Number(raw.toFixed(1))} mm`;
  }
  if (tagId === 0x9209) {
    return (raw & 1) === 1 ? "Fired" : "Did not fire";
  }
  if (tagId === 0xa403) {
    return raw === 0 ? "Auto" : "Manual";
  }
  return String(Number.isInteger(raw) ? raw : Number(raw.toFixed(3)));
}

function parseTiffExif(
  view: DataView,
  tiffStart: number
): { entries: MetadataEntry[]; gps: GpsCoordinates | null } {
  const entries: MetadataEntry[] = [];
  if (tiffStart + 8 > view.byteLength) return { entries, gps: null };

  const byteOrder = view.getUint16(tiffStart, false);
  const littleEndian = byteOrder === 0x4949;
  if (!littleEndian && byteOrder !== 0x4d4d) {
    return { entries, gps: null };
  }

  const magic = view.getUint16(tiffStart + 2, littleEndian);
  if (magic !== 42) return { entries, gps: null };

  const ifd0Offset = view.getUint32(tiffStart + 4, littleEndian);
  let exifIfdPointer: number | null = null;
  let gpsIfdPointer: number | null = null;

  const readIfd = (
    relOffset: number,
    tagMap: Record<number, { name: string; group: MetadataEntry["group"] }>,
    onSpecial?: (tagId: number, raw: string | number | number[]) => void
  ) => {
    const absOffset = tiffStart + relOffset;
    if (absOffset + 2 > view.byteLength) return;
    const count = view.getUint16(absOffset, littleEndian);
    for (let i = 0; i < count; i++) {
      const entryOffset = absOffset + 2 + i * 12;
      if (entryOffset + 12 > view.byteLength) break;
      const tagId = view.getUint16(entryOffset, littleEndian);
      const val = readTagValue(view, tiffStart, entryOffset, littleEndian);
      if (val === null || val === "") continue;

      if (tagId === 0x8769 && typeof val === "number") {
        exifIfdPointer = val;
        continue;
      }
      if (tagId === 0x8825 && typeof val === "number") {
        gpsIfdPointer = val;
        continue;
      }

      if (onSpecial) onSpecial(tagId, val);

      const meta = tagMap[tagId];
      if (meta) {
        entries.push({
          tag: meta.name,
          value: formatTagValue(tagId, val),
          group: meta.group,
        });
      }
    }
  };

  readIfd(ifd0Offset, IFD0_TAGS);

  if (exifIfdPointer !== null) {
    readIfd(exifIfdPointer, EXIF_TAGS);
  }

  let gps: GpsCoordinates | null = null;
  if (gpsIfdPointer !== null) {
    let latRef = "N";
    let lonRef = "E";
    let latArr: number[] | null = null;
    let lonArr: number[] | null = null;
    let alt: number | undefined;
    let altRef = 0;
    let gpsDate: string | null = null;

    readIfd(gpsIfdPointer, {}, (tagId, val) => {
      if (tagId === 0x0001 && typeof val === "string") latRef = val;
      if (tagId === 0x0002 && Array.isArray(val)) latArr = val;
      if (tagId === 0x0003 && typeof val === "string") lonRef = val;
      if (tagId === 0x0004 && Array.isArray(val)) lonArr = val;
      if (tagId === 0x0005 && typeof val === "number") altRef = val;
      if (tagId === 0x0006 && typeof val === "number") alt = val;
      if (tagId === 0x001d && typeof val === "string") gpsDate = val;
    });

    if (latArr && lonArr && (latArr as number[]).length >= 3 && (lonArr as number[]).length >= 3) {
      const toDecimal = (dms: number[], ref: string) => {
        const dec = dms[0] + dms[1] / 60 + dms[2] / 3600;
        return ref === "S" || ref === "W" ? -dec : dec;
      };
      const latitude = toDecimal(latArr, latRef);
      const longitude = toDecimal(lonArr, lonRef);
      const signedAlt = alt !== undefined ? (altRef === 1 ? -alt : alt) : undefined;

      gps = {
        latitude: Number(latitude.toFixed(6)),
        longitude: Number(longitude.toFixed(6)),
        altitude: signedAlt !== undefined ? Number(signedAlt.toFixed(1)) : undefined,
      };

      entries.push({
        tag: "GPS Latitude",
        value: `${gps.latitude}° (${latRef})`,
        group: "GPS",
      });
      entries.push({
        tag: "GPS Longitude",
        value: `${gps.longitude}° (${lonRef})`,
        group: "GPS",
      });
      if (gps.altitude !== undefined) {
        entries.push({
          tag: "GPS Altitude",
          value: `${gps.altitude} m`,
          group: "GPS",
        });
      }
      if (gpsDate) {
        entries.push({
          tag: "GPS Date",
          value: gpsDate,
          group: "GPS",
        });
      }
    }
  }

  return { entries, gps };
}

export function parseImageMetadata(buffer: ArrayBuffer): ParsedMetadata {
  const view = new DataView(buffer);
  const warnings: string[] = [];

  if (buffer.byteLength < 12) {
    return { format: "Unknown", entries: [], gps: null, hasXmpOrIptc: false, warnings };
  }

  // Check JPEG (0xFFD8)
  if (view.getUint16(0, false) === 0xffd8) {
    let offset = 2;
    let entries: MetadataEntry[] = [];
    let gps: GpsCoordinates | null = null;
    let hasXmpOrIptc = false;

    while (offset + 4 <= view.byteLength) {
      if (view.getUint8(offset) !== 0xff) break;
      const marker = view.getUint16(offset, false);
      if (marker === 0xffda || marker === 0xffd9) break; // SOS or EOI

      const segmentLen = view.getUint16(offset + 2, false);
      if (segmentLen < 2 || offset + 2 + segmentLen > view.byteLength) break;

      if (marker === 0xffe1) {
        const header = readString(view, offset + 4, 6);
        if (header === "Exif") {
          const parsed = parseTiffExif(view, offset + 10);
          entries = entries.concat(parsed.entries);
          if (parsed.gps) gps = parsed.gps;
        } else if (readString(view, offset + 4, 28).includes("adobe.com/xap")) {
          hasXmpOrIptc = true;
        }
      } else if (marker === 0xffed || marker === 0xfffe) {
        hasXmpOrIptc = true;
      }

      offset += 2 + segmentLen;
    }

    if (gps) {
      warnings.push("GPS coordinates found — this photo reveals where it was taken.");
    }
    if (hasXmpOrIptc) {
      warnings.push("Additional XMP/IPTC/Comment segments detected.");
    }

    return { format: "JPEG", entries, gps, hasXmpOrIptc, warnings };
  }

  // Check PNG (89 50 4E 47)
  if (view.getUint32(0, false) === 0x89504e47) {
    let offset = 8;
    let entries: MetadataEntry[] = [];
    let gps: GpsCoordinates | null = null;

    while (offset + 8 <= view.byteLength) {
      const length = view.getUint32(offset, false);
      const type = readString(view, offset + 4, 4);
      const dataStart = offset + 8;

      if (dataStart + length + 4 > view.byteLength) break;

      if (type === "eXIf") {
        const parsed = parseTiffExif(view, dataStart);
        entries = entries.concat(parsed.entries);
        if (parsed.gps) gps = parsed.gps;
      } else if (type === "tEXt") {
        const raw = readString(view, dataStart, Math.min(length, 512));
        const nullIdx = new Uint8Array(buffer, dataStart, length).indexOf(0);
        if (nullIdx > 0) {
          const key = readString(view, dataStart, nullIdx);
          const val = readString(view, dataStart + nullIdx + 1, length - nullIdx - 1);
          if (key && val) {
            entries.push({ tag: key, value: val, group: "Other" });
          }
        } else if (raw) {
          entries.push({ tag: "PNG Text", value: raw, group: "Other" });
        }
      }

      if (type === "IEND") break;
      offset += 12 + length;
    }

    if (gps) {
      warnings.push("GPS coordinates found — this photo reveals where it was taken.");
    }

    return { format: "PNG", entries, gps, hasXmpOrIptc: false, warnings };
  }

  // Check WebP (RIFF....WEBP)
  if (
    readString(view, 0, 4) === "RIFF" &&
    readString(view, 8, 4) === "WEBP"
  ) {
    let offset = 12;
    let entries: MetadataEntry[] = [];
    let gps: GpsCoordinates | null = null;

    while (offset + 8 <= view.byteLength) {
      const chunkId = readString(view, offset, 4);
      const chunkSize = view.getUint32(offset + 4, true);
      const dataStart = offset + 8;

      if (chunkId === "EXIF" && dataStart + chunkSize <= view.byteLength) {
        const maybeExif = readString(view, dataStart, 4);
        const tiffStart = maybeExif === "Exif" ? dataStart + 6 : dataStart;
        const parsed = parseTiffExif(view, tiffStart);
        entries = entries.concat(parsed.entries);
        if (parsed.gps) gps = parsed.gps;
      }

      offset += 8 + chunkSize + (chunkSize % 2);
    }

    if (gps) {
      warnings.push("GPS coordinates found — this photo reveals where it was taken.");
    }

    return { format: "WebP", entries, gps, hasXmpOrIptc: false, warnings };
  }

  return { format: "Unknown", entries: [], gps: null, hasXmpOrIptc: false, warnings };
}

/**
 * Losslessly strip APP1..APP15 (except APP0 JFIF) and COM segments from a JPEG.
 */
export function stripJpegMetadataLossless(buffer: ArrayBuffer): Blob {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const chunks: Uint8Array[] = [];

  // Copy SOI (0xFFD8)
  chunks.push(bytes.slice(0, 2));
  let offset = 2;

  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      chunks.push(bytes.slice(offset));
      break;
    }

    const marker = view.getUint16(offset, false);
    if (marker === 0xffda) {
      // Start of Scan: copy rest of image data verbatim
      chunks.push(bytes.slice(offset));
      break;
    }
    if (marker === 0xffd9) {
      chunks.push(bytes.slice(offset, offset + 2));
      break;
    }

    const segmentLen = view.getUint16(offset + 2, false);
    const nextOffset = offset + 2 + segmentLen;
    if (segmentLen < 2 || nextOffset > bytes.length) {
      chunks.push(bytes.slice(offset));
      break;
    }

    // Strip APP1..APP15 (0xFFE1..0xFFEF) and COM (0xFFFE)
    const shouldStrip =
      (marker >= 0xffe1 && marker <= 0xffef) || marker === 0xfffe;

    if (!shouldStrip) {
      chunks.push(bytes.slice(offset, nextOffset));
    }

    offset = nextOffset;
  }

  return new Blob(chunks as BlobPart[], { type: "image/jpeg" });
}

/**
 * Strip metadata for PNG, WebP, or any browser-decodable image by re-encoding via Canvas.
 */
export async function stripImageMetadataViaCanvas(
  file: File
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const targetType =
    file.type === "image/webp"
      ? "image/webp"
      : file.type === "image/jpeg"
      ? "image/jpeg"
      : "image/png";

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to export stripped image"));
      },
      targetType,
      0.95
    );
  });
}
