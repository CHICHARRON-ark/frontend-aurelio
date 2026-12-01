import Svg, { Circle, Path, Rect } from "react-native-svg";

export function artKind(product) {
  const src = `${product?.image || ""} ${product?.id || ""} ${product?.category || ""}`;
  if (/cinta/i.test(src)) return "cinta";
  if (/llave|plomer/i.test(src)) return "llave";
  if (/bateria|mec[aá]n/i.test(src)) return "bateria";
  if (/jardin|jard[ií]n/i.test(src)) return "jardin";
  return "foco";
}

export function ProductArt({ kind = "foco", size = 64 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Rect width="160" height="160" rx="20" fill="#e7f2f0" />
      {kind === "cinta" && (
        <>
          <Circle cx="80" cy="80" r="42" fill="#fff" stroke="#0f5c56" strokeWidth="4" />
          <Circle cx="80" cy="80" r="16" fill="#0f5c56" />
          <Path d="M122 80h18l-8 14" fill="none" stroke="#e07a2f" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      {kind === "llave" && (
        <>
          <Path d="M48 96c0-18 14-32 32-32s32 14 32 32v28H48V96z" fill="#fff" stroke="#0f5c56" strokeWidth="4" />
          <Path d="M64 64V42h32v22" fill="none" stroke="#0f5c56" strokeWidth="4" />
          <Rect x="72" y="104" width="16" height="20" rx="3" fill="#e07a2f" />
        </>
      )}
      {kind === "bateria" && (
        <>
          <Rect x="36" y="48" width="88" height="72" rx="8" fill="#fff" stroke="#0f5c56" strokeWidth="4" />
          <Rect x="58" y="34" width="14" height="14" rx="2" fill="#0f5c56" />
          <Rect x="88" y="34" width="14" height="14" rx="2" fill="#e07a2f" />
          <Path d="M70 84h20M80 74v20" stroke="#0f5c56" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {kind === "jardin" && (
        <>
          <Path d="M80 36c18 18 28 34 28 50a28 28 0 0 1-56 0c0-16 10-32 28-50z" fill="#0f5c56" />
          <Path d="M80 70v54" stroke="#e07a2f" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      {kind !== "cinta" && kind !== "llave" && kind !== "bateria" && kind !== "jardin" && (
        <>
          <Path d="M80 28c-22 0-38 16-38 38 0 16 8 26 16 34 4 4 6 8 6 14h32c0-6 2-10 6-14 8-8 16-18 16-34 0-22-16-38-38-38z" fill="#fff" stroke="#0f5c56" strokeWidth="4" />
          <Path d="M68 118h24M70 128h20M74 138h12" stroke="#0f5c56" strokeWidth="4" strokeLinecap="round" />
          <Circle cx="80" cy="64" r="10" fill="#e07a2f" />
        </>
      )}
    </Svg>
  );
}
