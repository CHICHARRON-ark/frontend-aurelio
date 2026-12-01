import { createContext, useContext, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Icon } from "./icons";
import { useApp } from "./store";
import { colors } from "./theme";

const NavContext = createContext(null);
export function useNav() {
  return useContext(NavContext);
}

const CLIENT_TABS = [
  ["inicio", "Inicio", "home"],
  ["tienda", "Tienda", "bag"],
  ["citas", "Citas", "cal"],
  ["perfil", "Perfil", "user"],
];

const TECH_TABS = [
  ["pedidos", "Pedidos", "box"],
  ["agenda", "Agenda", "cal"],
  ["publicar", "Publicar", "bag"],
  ["ganancias", "Ganancias", "pay"],
  ["perfil-tecnico", "Perfil", "user"],
];

export function Navigator({ children }) {
  const app = useApp();
  const [stack, setStack] = useState([{ name: "entrar" }]);
  const screen = stack[stack.length - 1];
  const root = app.me?.role === "tecnico" ? "pedidos" : "inicio";
  const nav = useMemo(() => ({
    screen,
    push: (name, params) => setStack((s) => [...s, { name, params }]),
    back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : [{ name: root }])),
    reset: (name, params) => setStack([{ name, params }]),
    open: (name, params, rootName) => setStack([{ name: rootName || root }, { name, params }]),
  }), [screen, root]);
  return <NavContext.Provider value={nav}>{children}</NavContext.Provider>;
}

export function money(n) {
  return `$${Number(n || 0).toLocaleString("es-MX")}`;
}

export function Shell({ bare, tab, children }) {
  const nav = useNav();
  const app = useApp();
  if (bare) {
    return (
      <View style={s.bare}>
        <ScrollView contentContainerStyle={s.bareContent} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </View>
    );
  }
  const tech = app.me?.role === "tecnico";
  const tabs = tech ? TECH_TABS : CLIENT_TABS;
  const showTabs = Boolean(tab);
  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={s.brandRow}>
          <View style={s.mark}><Text style={s.markText}>S</Text></View>
          <View>
            <Text style={s.brand}>ServiFix</Text>
            <Text style={s.brandSub}>{tech ? "Técnico" : "Cliente"}</Text>
          </View>
        </View>
        <Pressable onPress={() => { app.logout(); nav.reset("entrar"); }}><Text style={s.link}>Salir</Text></Pressable>
      </View>
      <ScrollView style={s.flex} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {showTabs && (
        <View style={s.tabs}>
          {tabs.map(([id, label, icon]) => {
            const on = tab === id;
            return (
              <Pressable key={id} style={s.tab} onPress={() => nav.reset(id)}>
                <Icon name={icon} size={tech ? 18 : 20} color={on ? colors.brand : "#9a99a0"} />
                <Text style={[s.tabLabel, on && s.tabOn]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

export function Back({ label }) {
  const nav = useNav();
  return (
    <Pressable style={s.backRow} onPress={nav.back}>
      <View style={s.backBtn}><Icon name="chevron" size={18} color={colors.ink} /></View>
      {!!label && <Text style={s.backLabel}>{label}</Text>}
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, secure, keyboard, placeholder, maxLength }) {
  return (
    <View>
      <Text style={s.label}>{label}</Text>
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secure}
        keyboardType={keyboard || "default"}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        maxLength={maxLength}
        autoCapitalize={keyboard === "email-address" ? "none" : "sentences"}
      />
    </View>
  );
}

export function Btn({ title, onPress, kind = "solid" }) {
  const style = kind === "ghost" ? s.ghost : kind === "danger" ? s.danger : s.btn;
  const text = kind === "ghost" ? s.ghostText : kind === "danger" ? s.dangerText : s.btnText;
  return (
    <Pressable style={style} onPress={onPress}>
      <Text style={text}>{title}</Text>
    </Pressable>
  );
}

export function Stars({ value = 5 }) {
  const full = Math.max(0, Math.min(5, Math.round(value)));
  return <Text style={s.star}>{"★".repeat(full)}{"☆".repeat(5 - full)}</Text>;
}

const PILL = {
  ok: { bg: "#e7f2f0", fg: "#146246" },
  warn: { bg: "#fff3d6", fg: "#9a6210" },
  info: { bg: "#d7e8e6", fg: "#0f5c56" },
  mute: { bg: "#eceef2", fg: "#667774" },
  bad: { bg: "#fde8e6", fg: "#a11f1f" },
};

export function Pill({ kind = "mute", children }) {
  const tone = PILL[kind] || PILL.mute;
  return <View style={[s.pill, { backgroundColor: tone.bg }]}><Text style={[s.pillText, { color: tone.fg }]}>{children}</Text></View>;
}

export function statusKind(status) {
  if (status === "pagado" || status === "aceptado") return "ok";
  if (status === "en camino" || status === "en proceso") return "info";
  if (status === "cancelado") return "mute";
  return "warn";
}

export function statusLabel(status) {
  const labels = {
    "por aceptar": "Por aceptar",
    aceptado: "Aceptado",
    "en camino": "En camino",
    "en proceso": "En proceso",
    terminado: "Terminado",
    pagado: "Pagado",
    cancelado: "Cancelado",
    esperando: "Esperando técnico",
  };
  return labels[status] || status;
}

export function Steps({ items }) {
  return items.map((item, i) => (
    <View key={item.title} style={s.step}>
      <View style={s.rail}>
        <View style={[s.ball, item.state === "done" && s.ballDone, item.state === "on" && s.ballOn]} />
        {i < items.length - 1 && <View style={s.stepLine} />}
      </View>
      <View style={s.flex}>
        <Text style={s.cardTitle}>{item.title}</Text>
        {!!item.detail && <Text style={s.small}>{item.detail}</Text>}
      </View>
    </View>
  ));
}

export function Chip({ on, label, onPress }) {
  return (
    <Pressable style={[s.chip, on && s.chipOn]} onPress={onPress}>
      <Text style={[s.chipText, on && s.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  bare: { flex: 1, backgroundColor: colors.canvas },
  bareContent: { padding: 20, paddingTop: 56, paddingBottom: 32 },
  header: { paddingTop: 48, paddingHorizontal: 16, paddingBottom: 4, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  mark: { width: 34, height: 34, borderRadius: 8, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  markLight: { backgroundColor: colors.white },
  markText: { color: colors.white, fontWeight: "800", fontSize: 18 },
  markTextDark: { color: colors.brand, fontWeight: "800", fontSize: 18 },
  brand: { color: colors.ink, fontWeight: "800", fontSize: 16 },
  brandSub: { color: colors.muted, fontSize: 12 },
  link: { color: colors.brand, fontWeight: "800" },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  backLabel: { color: colors.ink, fontWeight: "800", fontSize: 16 },
  kicker: { color: colors.brand, fontSize: 11, fontWeight: "800", letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 4 },
  h1: { color: colors.ink, fontSize: 26, fontWeight: "700", letterSpacing: -0.4, marginBottom: 6 },
  lead: { color: colors.muted, fontSize: 14, lineHeight: 20, marginBottom: 10 },
  label: { color: colors.ink, fontSize: 13, fontWeight: "700", marginBottom: 6, marginTop: 8 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15, color: colors.ink },
  btn: { backgroundColor: colors.brand, borderRadius: 8, padding: 13, marginTop: 8, borderWidth: 1, borderColor: colors.brand },
  btnText: { color: colors.white, textAlign: "center", fontWeight: "800", fontSize: 15 },
  ghost: { borderWidth: 1, borderColor: "#c5d6d3", borderRadius: 8, padding: 13, marginTop: 8, backgroundColor: colors.white },
  ghostText: { color: colors.brand, textAlign: "center", fontWeight: "800", fontSize: 15 },
  danger: { backgroundColor: colors.white, borderRadius: 8, padding: 13, marginTop: 8, borderWidth: 1, borderColor: "#f0c9c6" },
  dangerText: { color: colors.danger, textAlign: "center", fontWeight: "800", fontSize: 15 },
  err: { color: colors.danger, marginTop: 10, lineHeight: 18 },
  note: { color: colors.muted, fontSize: 13, lineHeight: 18, marginTop: 8 },
  okbox: { backgroundColor: "#e5f6ea", color: "#146c36", borderRadius: 10, padding: 12, marginTop: 10 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, marginBottom: 10 },
  flat: { borderRadius: 0 },
  cardSel: { borderColor: colors.brand, borderWidth: 2 },
  cardTitle: { color: colors.ink, fontWeight: "800", fontSize: 15 },
  small: { color: colors.muted, fontSize: 12, marginTop: 2, lineHeight: 17 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  price: { color: colors.ink, fontWeight: "800" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  chip: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  chipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { color: colors.ink, fontWeight: "700", fontSize: 13 },
  chipTextOn: { color: colors.white },
  star: { color: "#f5a623", fontSize: 12, letterSpacing: 1 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 11, fontWeight: "800" },
  who: { flexDirection: "row", gap: 10, alignItems: "center" },
  avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  avatarSm: { width: 36, height: 36, borderRadius: 8 },
  avatarText: { color: colors.white, fontWeight: "800", fontSize: 13 },
  hero: { backgroundColor: colors.brand, marginHorizontal: -16, marginBottom: 16, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 22, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  hello: { color: "rgba(255,255,255,0.8)", fontWeight: "600", fontSize: 13 },
  heroTitle: { color: colors.white, fontSize: 24, fontWeight: "700", letterSpacing: -0.4, marginTop: 2, maxWidth: 260 },
  searchRow: { flexDirection: "row", gap: 8, marginTop: 14, alignItems: "center" },
  search: { flex: 1, backgroundColor: colors.white, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: colors.ink, fontSize: 14 },
  sq: { width: 44, height: 44, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.16)", borderWidth: 1, borderColor: "rgba(255,255,255,0.28)", alignItems: "center", justifyContent: "center", position: "relative" },
  loc: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12, paddingVertical: 7, paddingHorizontal: 12, backgroundColor: "rgba(255,255,255,0.14)", borderWidth: 1, borderColor: "rgba(255,255,255,0.22)" },
  locText: { color: colors.white, fontSize: 12, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 6 },
  cat: { width: "48.5%", backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, minHeight: 108, marginBottom: 10 },
  ico: { width: 36, height: 36, borderRadius: 8, backgroundColor: colors.wash, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  banner: { backgroundColor: colors.deep, borderRadius: 14, padding: 16, marginBottom: 16, marginTop: 6 },
  bannerKicker: { color: "rgba(255,255,255,0.88)", fontSize: 12, fontWeight: "800", letterSpacing: 0.4 },
  bannerTitle: { color: colors.white, fontSize: 18, fontWeight: "700", marginVertical: 4 },
  sec: { color: colors.ink, fontWeight: "800", marginBottom: 8, marginTop: 4 },
  product: { flexDirection: "row", gap: 12, alignItems: "center" },
  authCard: { backgroundColor: colors.white, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: colors.border },
  authTop: { backgroundColor: colors.brand, padding: 18, flexDirection: "row", gap: 12, alignItems: "center" },
  authMeta: { flexDirection: "row", backgroundColor: colors.wash },
  authMetaCell: { flex: 1, padding: 12 },
  authMetaLabel: { color: colors.brand, fontSize: 11, fontWeight: "800", letterSpacing: 0.4 },
  authBody: { padding: 18 },
  accounts: { marginTop: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.canvas, padding: 12 },
  badge: { position: "absolute", top: -4, right: -4, backgroundColor: colors.accent, borderRadius: 8, minWidth: 16, paddingHorizontal: 4 },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: "800", textAlign: "center" },
  qty: { flexDirection: "row", alignItems: "center", gap: 16, marginVertical: 8 },
  qtyBtn: { fontSize: 22, color: colors.brand, fontWeight: "800", width: 28, textAlign: "center" },
  total: { backgroundColor: colors.white, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border, marginTop: 8 },
  big: { fontSize: 32, fontWeight: "800", color: colors.ink },
  step: { flexDirection: "row", gap: 10 },
  rail: { width: 16, alignItems: "center" },
  ball: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.white, marginTop: 3 },
  ballOn: { borderColor: colors.brand, backgroundColor: colors.brand },
  ballDone: { borderColor: colors.brand, backgroundColor: colors.wash },
  stepLine: { width: 2, flex: 1, backgroundColor: colors.border, minHeight: 18 },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.white, paddingBottom: 16, paddingTop: 6 },
  tab: { flex: 1, alignItems: "center" },
  tabIcon: { color: "#9a99a0", fontSize: 14, fontWeight: "700" },
  tabLabel: { color: "#9a99a0", fontWeight: "700", fontSize: 10, marginTop: 1 },
  tabOn: { color: colors.brand },
});
