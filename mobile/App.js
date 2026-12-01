import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { ProductArt } from "./src/ProductArt";
import { CATEGORIES, ORDERS, PRODUCTS, USERS, artForCategory } from "./src/data";
import { colors } from "./src/theme";
import { digitsOnly, emailError, maskLabel, maskName, maskPhone, nameError, passwordError, phoneError } from "./src/validators";

const money = (n) => `$${Number(n).toLocaleString("es-MX")}`;

export default function App() {
  const [users, setUsers] = useState(USERS);
  const [products, setProducts] = useState(PRODUCTS);
  const [orders] = useState(ORDERS);
  const [session, setSession] = useState(null);
  const [cart, setCart] = useState(null);
  const [stack, setStack] = useState([{ name: "entrar" }]);
  const screen = stack[stack.length - 1];

  const nav = useMemo(() => ({
    push: (name, params) => setStack((s) => [...s, { name, params }]),
    back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    reset: (name) => setStack([{ name }]),
  }), []);

  const me = session;
  const home = me?.role === "tecnico" ? "pedidos" : "inicio";

  function login(email, password) {
    const user = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
    if (!user) return "Correo o contraseña incorrectos. No se abre la app.";
    setSession(user);
    nav.reset(user.role === "tecnico" ? "pedidos" : "inicio");
    return "";
  }

  function register(form) {
    const checks = [nameError(form.name), emailError(form.email), phoneError(form.phone), passwordError(form.password)];
    const message = checks.find(Boolean);
    if (message) return message;
    const email = form.email.trim().toLowerCase();
    if (users.some((u) => u.email === email)) return "Ya existe una cuenta con ese correo.";
    const user = { id: `u-${Date.now()}`, name: form.name.trim(), email, phone: form.phone.trim(), password: form.password, role: "cliente" };
    setUsers((list) => [...list, user]);
    setSession(user);
    nav.reset("inicio");
    return "";
  }

  function publishPart(part) {
    const name = part.name.trim();
    const price = Number(digitsOnly(part.price));
    const stock = Number(digitsOnly(part.stock));
    if (!name || !price || Number.isNaN(stock)) return "Faltan nombre, precio o existencias.";
    setProducts((list) => [
      ...list,
      {
        id: `pr-${Date.now()}`,
        name,
        category: part.category,
        price,
        stock,
        techId: me.id,
        tech: me.name,
        place: part.place.trim() || "Tu punto de atención",
        art: artForCategory(part.category),
        detail: `Se recoge con ${me.name}. Sin envío a domicilio.`,
      },
    ]);
    return "";
  }

  const clientTabs = [
    ["inicio", "Inicio"],
    ["tienda", "Tienda"],
    ["citas", "Citas"],
    ["perfil", "Perfil"],
  ];
  const techTabs = [
    ["pedidos", "Pedidos"],
    ["publicar", "Publicar"],
    ["perfil", "Perfil"],
  ];
  const tabs = me?.role === "tecnico" ? techTabs : clientTabs;
  const showTabs = me && tabs.some(([id]) => id === screen.name);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {screen.name === "entrar" && <Entrar onLogin={login} goRegister={() => nav.reset("registro")} />}
        {screen.name === "registro" && <Registro onRegister={register} goLogin={() => nav.reset("entrar")} />}
        {screen.name === "inicio" && <Inicio name={me?.name} openStore={() => nav.reset("tienda")} />}
        {screen.name === "tienda" && <Tienda products={products} open={(id) => nav.push("producto", { id })} />}
        {screen.name === "producto" && (
          <Producto
            product={products.find((p) => p.id === screen.params?.id)}
            back={nav.back}
            add={(qty) => { setCart({ productId: screen.params.id, qty }); nav.push("carrito"); }}
          />
        )}
        {screen.name === "carrito" && (
          <Carrito
            line={cart}
            product={products.find((p) => p.id === cart?.productId)}
            back={nav.back}
            setQty={(qty) => setCart((line) => ({ ...line, qty }))}
            clear={() => setCart(null)}
          />
        )}
        {screen.name === "citas" && <Citas rows={orders.filter((o) => o.clientId === me?.id)} />}
        {screen.name === "pedidos" && <Pedidos rows={orders.filter((o) => o.techId === me?.id)} />}
        {screen.name === "publicar" && <Publicar onSave={publishPart} />}
        {screen.name === "perfil" && (
          <Perfil user={me} onLogout={() => { setSession(null); setCart(null); nav.reset("entrar"); }} />
        )}
      </ScrollView>
      {showTabs && (
        <View style={styles.tabs}>
          {tabs.map(([id, label]) => (
            <Pressable key={id} style={styles.tab} onPress={() => nav.reset(id === "inicio" ? home : id)}>
              <Text style={[styles.tabLabel, screen.name === id && styles.tabOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

function Field({ label, value, onChangeText, secure, keyboard, placeholder, maxLength }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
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

function Entrar({ onLogin, goRegister }) {
  const [email, setEmail] = useState("ana.garcia@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <View>
      <Text style={styles.brand}>ServiFix</Text>
      <Text style={styles.h1}>Entra a ServiFix</Text>
      <Text style={styles.lead}>Misma cuenta de demostración que la web. Contraseña: servifix</Text>
      <Field label="Correo" value={email} keyboard="email-address" onChangeText={setEmail} />
      <Field label="Contraseña" value={password} secure onChangeText={setPassword} placeholder="Mínimo 8 caracteres" />
      {!!error && <Text style={styles.err}>{error}</Text>}
      <Pressable style={styles.btn} onPress={() => setError(onLogin(email, password))}><Text style={styles.btnText}>Entrar</Text></Pressable>
      <Pressable style={styles.ghost} onPress={goRegister}><Text style={styles.ghostText}>Crear cuenta</Text></Pressable>
    </View>
  );
}

function Registro({ onRegister, goLogin }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const set = (key, mask) => (value) => setForm((f) => ({ ...f, [key]: mask ? mask(value) : value }));
  return (
    <View>
      <Text style={styles.h1}>Crear cuenta</Text>
      <Text style={styles.lead}>Solo letras en el nombre, 10 dígitos en el teléfono y correo permitido.</Text>
      <Field label="Nombre" value={form.name} onChangeText={set("name", maskName)} placeholder="Ana García" />
      <Field label="Correo" value={form.email} keyboard="email-address" onChangeText={set("email")} placeholder="ana.garcia@gmail.com" />
      <Field label="Teléfono" value={form.phone} keyboard="number-pad" maxLength={12} onChangeText={set("phone", maskPhone)} placeholder="653 120 4488" />
      <Field label="Contraseña" value={form.password} secure onChangeText={set("password")} />
      {!!error && <Text style={styles.err}>{error}</Text>}
      <Pressable style={styles.btn} onPress={() => setError(onRegister(form))}><Text style={styles.btnText}>Crear cuenta</Text></Pressable>
      <Pressable style={styles.ghost} onPress={goLogin}><Text style={styles.ghostText}>Ya tengo cuenta</Text></Pressable>
    </View>
  );
}

function Inicio({ name, openStore }) {
  return (
    <View>
      <Text style={styles.kicker}>San Luis Río Colorado</Text>
      <Text style={styles.h1}>Hola, {name?.split(" ")[0]}</Text>
      <Pressable style={styles.banner} onPress={openStore}>
        <Text style={styles.bannerKicker}>TIENDA SERVIFIX</Text>
        <Text style={styles.bannerTitle}>Refacciones con foto</Text>
        <Text style={styles.bannerSub}>Recoge con el técnico. Sin envío.</Text>
      </Pressable>
    </View>
  );
}

function Tienda({ products, open }) {
  const [cat, setCat] = useState("Todo");
  const items = products.filter((p) => cat === "Todo" || p.category === cat);
  return (
    <View>
      <Text style={styles.kicker}>Tienda ServiFix</Text>
      <Text style={styles.h1}>Refacciones</Text>
      <View style={styles.chips}>
        {CATEGORIES.map((c) => (
          <Pressable key={c} style={[styles.chip, cat === c && styles.chipOn]} onPress={() => setCat(c)}>
            <Text style={[styles.chipText, cat === c && styles.chipTextOn]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      {items.map((p) => (
        <Pressable key={p.id} style={styles.card} onPress={() => open(p.id)}>
          <ProductArt kind={p.art} size={64} />
          <View style={{ flex: 1 }}>
            <View style={styles.row}><Text style={styles.cardTitle}>{p.name}</Text><Text style={styles.price}>{money(p.price)}</Text></View>
            <Text style={styles.small}>{p.stock} disponibles · {p.category}</Text>
            <Text style={styles.small}>Recoge con {p.tech}</Text>
          </View>
        </Pressable>
      ))}
      {items.length === 0 && <Text style={styles.lead}>No hay refacciones en esta categoría.</Text>}
    </View>
  );
}

function Producto({ product, back, add }) {
  const [qty, setQty] = useState(1);
  if (!product) return <Text style={styles.lead}>Ese producto ya no está en la tienda.</Text>;
  return (
    <View>
      <Pressable onPress={back}><Text style={styles.link}>Volver</Text></Pressable>
      <View style={styles.hero}><ProductArt kind={product.art} size={160} /></View>
      <Text style={styles.kicker}>{product.category} · {product.tech}</Text>
      <Text style={styles.h1}>{product.name}</Text>
      <Text style={styles.lead}>{product.detail}</Text>
      <Text style={styles.big}>{money(product.price)}</Text>
      <View style={styles.qty}>
        <Pressable onPress={() => setQty((n) => Math.max(1, n - 1))}><Text style={styles.qtyBtn}>−</Text></Pressable>
        <Text style={styles.cardTitle}>{qty}</Text>
        <Pressable onPress={() => setQty((n) => Math.min(product.stock, n + 1))}><Text style={styles.qtyBtn}>+</Text></Pressable>
      </View>
      <Pressable style={styles.btn} onPress={() => add(qty)}><Text style={styles.btnText}>Agregar al carrito</Text></Pressable>
    </View>
  );
}

function Carrito({ line, product, back, setQty, clear }) {
  if (!line || !product) {
    return (
      <View>
        <Pressable onPress={back}><Text style={styles.link}>Volver</Text></Pressable>
        <Text style={styles.h1}>Tu carrito está vacío</Text>
      </View>
    );
  }
  return (
    <View>
      <Pressable onPress={back}><Text style={styles.link}>Volver</Text></Pressable>
      <Text style={styles.h1}>Recoges con {product.tech}</Text>
      <Text style={styles.lead}>{product.place} · sin entrega a domicilio</Text>
      <View style={styles.card}>
        <ProductArt kind={product.art} size={64} />
        <View style={{ flex: 1 }}>
          <View style={styles.row}><Text style={styles.cardTitle}>{product.name}</Text><Text style={styles.price}>{money(product.price * line.qty)}</Text></View>
          <View style={styles.qty}>
            <Pressable onPress={() => setQty(Math.max(1, line.qty - 1))}><Text style={styles.qtyBtn}>−</Text></Pressable>
            <Text style={styles.cardTitle}>{line.qty}</Text>
            <Pressable onPress={() => setQty(Math.min(product.stock, line.qty + 1))}><Text style={styles.qtyBtn}>+</Text></Pressable>
          </View>
        </View>
      </View>
      <Pressable style={styles.ghost} onPress={clear}><Text style={styles.ghostText}>Vaciar carrito</Text></Pressable>
    </View>
  );
}

function Citas({ rows }) {
  return (
    <View>
      <Text style={styles.h1}>Mis citas</Text>
      {rows.map((o) => (
        <View key={o.id} style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{o.service}</Text>
            <Text style={styles.small}>{o.when} · {o.status} · {money(o.price)}</Text>
          </View>
        </View>
      ))}
      {rows.length === 0 && <Text style={styles.lead}>No tienes citas.</Text>}
    </View>
  );
}

function Pedidos({ rows }) {
  return (
    <View>
      <Text style={styles.kicker}>App del técnico</Text>
      <Text style={styles.h1}>Pedidos</Text>
      {rows.map((o) => (
        <View key={o.id} style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{o.service}</Text>
            <Text style={styles.small}>{o.when} · {o.status}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function Publicar({ onSave }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [place, setPlace] = useState("");
  const [category, setCategory] = useState("Electricidad");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  return (
    <View>
      <Text style={styles.h1}>Nueva refacción</Text>
      <Field label="Nombre" value={name} onChangeText={(v) => setName(maskLabel(v))} placeholder="Foco LED 9W" />
      <Text style={styles.label}>Categoría</Text>
      <View style={styles.chips}>
        {CATEGORIES.filter((c) => c !== "Todo").map((c) => (
          <Pressable key={c} style={[styles.chip, category === c && styles.chipOn]} onPress={() => setCategory(c)}>
            <Text style={[styles.chipText, category === c && styles.chipTextOn]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      <Field label="Precio" value={price} keyboard="number-pad" onChangeText={(v) => setPrice(digitsOnly(v, 6))} />
      <Field label="Existencias" value={stock} keyboard="number-pad" onChangeText={(v) => setStock(digitsOnly(v, 4))} />
      <Field label="Dónde la recogen" value={place} onChangeText={setPlace} />
      {!!message && <Text style={ok ? styles.ok : styles.err}>{message}</Text>}
      <Pressable style={styles.btn} onPress={() => {
        const result = onSave({ name, price, stock, place, category });
        setOk(!result);
        setMessage(result || `${name.trim()} ya está en la tienda.`);
        if (!result) { setName(""); setPrice(""); setStock(""); }
      }}><Text style={styles.btnText}>Publicar producto</Text></Pressable>
    </View>
  );
}

function Perfil({ user, onLogout }) {
  return (
    <View>
      <Text style={styles.h1}>{user?.name}</Text>
      <Text style={styles.lead}>{user?.email} · {user?.phone}</Text>
      <Text style={styles.small}>{user?.role === "tecnico" ? "Técnico" : "Cliente"}</Text>
      <Pressable style={styles.ghost} onPress={onLogout}><Text style={styles.ghostText}>Cerrar sesión</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  scroll: { padding: 16, paddingTop: 56, paddingBottom: 32 },
  brand: { color: colors.brand, fontSize: 14, fontWeight: "800", letterSpacing: 1, marginBottom: 8 },
  kicker: { color: colors.brand, fontSize: 12, fontWeight: "800", letterSpacing: 0.4, marginBottom: 4 },
  h1: { color: colors.ink, fontSize: 28, fontWeight: "800", marginBottom: 8 },
  lead: { color: colors.muted, fontSize: 14, lineHeight: 20, marginBottom: 12 },
  label: { color: colors.ink, fontSize: 13, fontWeight: "700", marginBottom: 6, marginTop: 8 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 16, color: colors.ink },
  btn: { backgroundColor: colors.brand, borderRadius: 8, padding: 14, marginTop: 16 },
  btnText: { color: colors.white, textAlign: "center", fontWeight: "800", fontSize: 16 },
  ghost: { borderWidth: 1, borderColor: colors.brand, borderRadius: 8, padding: 14, marginTop: 10 },
  ghostText: { color: colors.brand, textAlign: "center", fontWeight: "800" },
  err: { color: colors.danger, marginTop: 10 },
  ok: { color: colors.brand, marginTop: 10 },
  banner: { backgroundColor: colors.deep, borderRadius: 14, padding: 16, marginTop: 8 },
  bannerKicker: { color: "#d7ebe8", fontSize: 12, fontWeight: "800" },
  bannerTitle: { color: colors.white, fontSize: 22, fontWeight: "800", marginTop: 4 },
  bannerSub: { color: "rgba(255,255,255,0.88)", marginTop: 4 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  chipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { color: colors.ink, fontWeight: "700" },
  chipTextOn: { color: colors.white },
  card: { flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12, marginBottom: 10 },
  cardTitle: { color: colors.ink, fontWeight: "800", fontSize: 15 },
  price: { color: colors.ink, fontWeight: "800" },
  small: { color: colors.muted, fontSize: 12, marginTop: 2 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  link: { color: colors.brand, fontWeight: "800", marginBottom: 8 },
  hero: { alignItems: "center", marginBottom: 8 },
  big: { fontSize: 28, fontWeight: "800", color: colors.ink, marginBottom: 8 },
  qty: { flexDirection: "row", alignItems: "center", gap: 16, marginVertical: 8 },
  qtyBtn: { fontSize: 22, color: colors.brand, fontWeight: "800", width: 28, textAlign: "center" },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.white, paddingBottom: 18, paddingTop: 8 },
  tab: { flex: 1, alignItems: "center" },
  tabLabel: { color: colors.muted, fontWeight: "700", fontSize: 12 },
  tabOn: { color: colors.brand },
});
