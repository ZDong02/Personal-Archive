declare module "subset-font" {
  interface VariationAxis {
    min?: number;
    max?: number;
    default?: number;
  }

  interface SubsetFontOptions {
    targetFormat?: "sfnt" | "truetype" | "woff" | "woff2";
    preserveNameIds?: number[];
    keepFeatures?: string[];
    variationAxes?: Record<string, number | VariationAxis>;
    keepAllGlyphs?: boolean;
    noLayoutClosure?: boolean;
    glyphNames?: boolean;
    noHinting?: boolean;
    notdefOutline?: boolean;
    dropTables?: string[];
  }

  export default function subsetFont(
    buffer: Buffer | Uint8Array,
    text?: string | null,
    options?: SubsetFontOptions,
  ): Promise<Buffer>;
}
