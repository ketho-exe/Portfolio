/** Line and paragraph separators, built from code points so no literal separator sits in the source. */
const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);

/** JSON-LD as a <script> body: `<`, `>` and `&` escaped (still valid JSON) so content can't close the tag. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .split(LS)
    .join("\\u2028")
    .split(PS)
    .join("\\u2029");
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
