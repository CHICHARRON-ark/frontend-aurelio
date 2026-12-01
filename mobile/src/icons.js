import Svg, { Circle, Path, Rect } from "react-native-svg";

const stroke = {
  fill: "none",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function Icon({ name, size = 22, color = "#0f5c56" }) {
  const pen = { ...stroke, stroke: color };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name === "home" && <Path {...pen} d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />}
      {name === "bag" && (
        <>
          <Path {...pen} d="M6 8h12l-1 12H7L6 8Z" />
          <Path {...pen} d="M9 8V7a3 3 0 0 1 6 0v1" />
        </>
      )}
      {name === "cal" && (
        <>
          <Rect {...pen} x="4" y="5" width="16" height="15" rx="2" />
          <Path {...pen} d="M8 3v4M16 3v4M4 10h16" />
        </>
      )}
      {name === "user" && (
        <>
          <Circle {...pen} cx="12" cy="8" r="3" />
          <Path {...pen} d="M5 19c1.4-3 3.8-4.5 7-4.5S17.6 16 19 19" />
        </>
      )}
      {name === "pay" && (
        <>
          <Circle {...pen} cx="12" cy="12" r="8" />
          <Path {...pen} d="M12 8v8M9.5 9.5c.6-.8 1.4-1.3 2.5-1.3 1.6 0 2.4.8 2.4 1.8S14 12.6 12 12.6 9.6 13.4 9.6 14.4 10.4 16.2 12 16.2c1.1 0 1.9-.5 2.5-1.2" />
        </>
      )}
      {name === "box" && (
        <>
          <Path {...pen} d="M12 3 20 7.5 12 12 4 7.5 12 3Z" />
          <Path {...pen} d="M20 7.5V16.5L12 21 4 16.5V7.5" />
        </>
      )}
      {name === "bell" && (
        <>
          <Path {...pen} d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16z" />
          <Path {...pen} d="M10 19a2 2 0 0 0 4 0" />
        </>
      )}
      {name === "menu" && <Path {...pen} d="M5 7h14M5 12h14M5 17h10" />}
      {name === "pin" && (
        <>
          <Path {...pen} d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
          <Circle {...pen} cx="12" cy="10" r="2.2" />
        </>
      )}
      {name === "chevron" && <Path {...pen} d="M14.5 6 8 12l6.5 6" />}
      {name === "bolt" && <Path {...pen} d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />}
      {name === "wrench" && <Path {...pen} d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4L10 12.6 8.6 11.2l6.1-4.9z" />}
      {name === "leaf" && (
        <>
          <Path {...pen} d="M5 19c8 0 14-8 14-14-6 0-14 6-14 14z" />
          <Path {...pen} d="M8 16c3-3 6-6 9-8" />
        </>
      )}
      {name === "drop" && <Path {...pen} d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" />}
    </Svg>
  );
}
