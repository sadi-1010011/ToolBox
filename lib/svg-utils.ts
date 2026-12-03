export interface SvgInfo {
  valid: boolean;
  error?: string;
  width: string | null;
  height: string | null;
  viewBox: string | null;
  elementCount: number;
  originalBytes: number;
}

export interface OptimizeOptions {
  removeComments: boolean;
  removeMetadata: boolean;
  removeEditorAttrs: boolean;
  collapseWhitespace: boolean;
}

export function inspectSvg(svgCode: string): SvgInfo {
  const originalBytes = new Blob([svgCode]).size;
  const trimmed = svgCode.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: "SVG input is empty.",
      width: null,
      height: null,
      viewBox: null,
      elementCount: 0,
      originalBytes,
    };
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, "image/svg+xml");
    const parseError = doc.querySelector("parsererror");
    const svgEl = doc.querySelector("svg");

    if (parseError || !svgEl) {
      return {
        valid: false,
        error: "Invalid SVG markup. Make sure there is a valid <svg> root element.",
        width: null,
        height: null,
        viewBox: null,
        elementCount: 0,
        originalBytes,
      };
    }

    const elementCount = svgEl.querySelectorAll("*").length;
    return {
      valid: true,
      width: svgEl.getAttribute("width"),
      height: svgEl.getAttribute("height"),
      viewBox: svgEl.getAttribute("viewBox"),
      elementCount,
      originalBytes,
    };
  } catch {
    return {
      valid: false,
      error: "Failed to parse SVG.",
      width: null,
      height: null,
      viewBox: null,
      elementCount: 0,
      originalBytes,
    };
  }
}

export function optimizeSvg(svgCode: string, options: OptimizeOptions): string {
  let out = svgCode.trim();

  // Strip XML declaration and DOCTYPE
  out = out.replace(/<\?xml[\s\S]*?\?>/gi, "");
  out = out.replace(/<!DOCTYPE[\s\S]*?>/gi, "");

  if (options.removeComments) {
    out = out.replace(/<!--[\s\S]*?-->/g, "");
  }

  if (options.removeMetadata) {
    out = out.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");
    out = out.replace(/<sodipodi:namedview[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/gi, "");
  }

  if (options.removeEditorAttrs) {
    out = out.replace(/\s+xmlns:(?:inkscape|sodipodi|sketch|dc|cc|rdf)=["'][^"']*["']/gi, "");
    out = out.replace(/\s+(?:inkscape|sodipodi|sketch):[a-zA-Z0-9_-]+=["'][^"']*["']/gi, "");
  }

  // Remove empty <defs></defs> or <defs/>
  out = out.replace(/<defs\s*\/>|<defs>\s*<\/defs>/gi, "");

  if (options.collapseWhitespace) {
    out = out
      .replace(/>\s+</g, "><")
      .replace(/\s{2,}/g, " ")
      .replace(/\s+>/g, ">")
      .replace(/\s+\/>/g, "/>")
      .trim();
  }

  return out;
}

const ATTR_CAMEL_MAP: Record<string, string> = {
  class: "className",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-opacity": "strokeOpacity",
  "fill-rule": "fillRule",
  "fill-opacity": "fillOpacity",
  "clip-rule": "clipRule",
  "clip-path": "clipPath",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "flood-color": "floodColor",
  "flood-opacity": "floodOpacity",
  "lighting-color": "lightingColor",
  "color-interpolation-filters": "colorInterpolationFilters",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "font-style": "fontStyle",
  "text-anchor": "textAnchor",
  "dominant-baseline": "dominantBaseline",
  "alignment-baseline": "alignmentBaseline",
  "baseline-shift": "baselineShift",
  "letter-spacing": "letterSpacing",
  "word-spacing": "wordSpacing",
  "marker-start": "markerStart",
  "marker-mid": "markerMid",
  "marker-end": "markerEnd",
  "paint-order": "paintOrder",
  "shape-rendering": "shapeRendering",
  "vector-effect": "vectorEffect",
  "xlink:href": "xlinkHref",
  "xmlns:xlink": "xmlnsXlink",
  tabindex: "tabIndex",
};

function styleStringToJsx(styleStr: string): string {
  const entries = styleStr
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((decl) => {
      const colonIdx = decl.indexOf(":");
      if (colonIdx === -1) return null;
      const prop = decl
        .slice(0, colonIdx)
        .trim()
        .replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
      const val = decl.slice(colonIdx + 1).trim();
      return `${prop}: "${val.replace(/"/g, '\\"')}"`;
    })
    .filter(Boolean);

  return `{{ ${entries.join(", ")} }}`;
}

export function svgToReactComponent(svgCode: string, componentName = "SvgIcon"): string {
  let jsx = svgCode
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  // Convert inline style="..." to style={{ ... }}
  jsx = jsx.replace(/\sstyle=["']([^"']*)["']/gi, (_, styleVal: string) => {
    return ` style=${styleStringToJsx(styleVal)}`;
  });

  // Convert known kebab-case attributes to camelCase
  for (const [kebab, camel] of Object.entries(ATTR_CAMEL_MAP)) {
    const escaped = kebab.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(\\s)${escaped}=`, "g");
    jsx = jsx.replace(regex, `$1${camel}=`);
  }

  // Spread {...props} on root <svg ...>
  jsx = jsx.replace(/<svg\b([^>]*)>/i, "<svg$1 {...props}>");

  return `import React from "react";

export function ${componentName}(props: React.SVGProps<SVGSVGElement>) {
  return (
    ${jsx}
  );
}
`;
}

export function svgToDataUri(svgCode: string): {
  encoded: string;
  base64: string;
  cssUrl: string;
} {
  const cleaned = svgCode.trim();
  const encodedPayload = encodeURIComponent(cleaned)
    .replace(/'/g, "%27")
    .replace(/"/g, "%22");
  const encoded = `data:image/svg+xml,${encodedPayload}`;

  let base64 = "";
  try {
    const bytes = new TextEncoder().encode(cleaned);
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    base64 = `data:image/svg+xml;base64,${btoa(bin)}`;
  } catch {
    base64 = "";
  }

  const cssUrl = `background-image: url("${encoded}");`;
  return { encoded, base64, cssUrl };
}
