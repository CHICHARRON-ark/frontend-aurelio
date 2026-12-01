import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useApp } from "../store";
import { Btn, Field, Shell, s, useNav } from "../ui";
import { maskName, maskPhone } from "../validators";

export function Entrar() {
  const app = useApp();
  const { reset } = useNav();
  const [email, setEmail] = useState("ana.garcia@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <Shell bare>
      <View style={s.authCard}>
        <View style={s.authTop}>
          <View style={[s.mark, s.markLight]}><Text style={s.markTextDark}>S</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 18 }}>ServiFix</Text>
            <Text style={{ color: "rgba(255,255,255,0.88)", fontSize: 12 }}>Contrata, compra y sigue tu servicio</Text>
          </View>
        </View>
        <View style={s.authMeta}>
          <View style={[s.authMetaCell, { borderRightWidth: 1, borderRightColor: "#c5d6d3" }]}>
            <Text style={s.authMetaLabel}>COBERTURA</Text>
            <Text>San Luis Río Colorado</Text>
          </View>
          <View style={s.authMetaCell}>
            <Text style={s.authMetaLabel}>SESIÓN</Text>
            <Text>7 días en la app</Text>
          </View>
        </View>
        <View style={s.authBody}>
          <Text style={s.h1}>Entra a ServiFix</Text>
          <Text style={s.lead}>Usa tu correo y contraseña. Si fallan, la app no se abre.</Text>
          <Field label="Correo" value={email} keyboard="email-address" onChangeText={setEmail} />
          <Field label="Contraseña" value={password} secure onChangeText={setPassword} placeholder="Mínimo 8 caracteres" />
          {!!error && <Text style={s.err}>{error}</Text>}
          <Btn title="Entrar" onPress={() => {
            const message = app.login(email, password);
            setError(message);
            if (!message) {
              const user = app.state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
              reset(user?.role === "tecnico" ? "pedidos" : "inicio");
            }
          }} />
          <Btn title="Crear cuenta" kind="ghost" onPress={() => reset("registro")} />
          <Pressable onPress={() => setOpen((v) => !v)} style={s.accounts}>
            <Text style={s.link}>{open ? "Ocultar cuentas" : "Cuentas de demostración"}</Text>
            {open && (
              <Text style={s.note}>Cliente · ana.garcia@gmail.com · servifix{"\n"}Técnico · carlos.mendez@gmail.com · servifix{"\n"}El administrador entra en la web</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Shell>
  );
}

export function Registro() {
  const app = useApp();
  const nav = useNav();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const set = (key, mask) => (value) => setForm((f) => ({ ...f, [key]: mask ? mask(value) : value }));
  return (
    <Shell bare>
      <View style={s.authCard}>
        <View style={s.authTop}>
          <View style={[s.mark, s.markLight]}><Text style={s.markTextDark}>S</Text></View>
          <View>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 18 }}>Crear cuenta</Text>
            <Text style={{ color: "rgba(255,255,255,0.88)", fontSize: 12 }}>Registro · RF-01</Text>
          </View>
        </View>
        <View style={s.authMeta}>
          <View style={[s.authMetaCell, { borderRightWidth: 1, borderRightColor: "#c5d6d3" }]}>
            <Text style={s.authMetaLabel}>COBERTURA</Text>
            <Text>San Luis Río Colorado</Text>
          </View>
          <View style={s.authMetaCell}>
            <Text style={s.authMetaLabel}>DOMINIOS</Text>
            <Text>Gmail, Outlook, Yahoo…</Text>
          </View>
        </View>
        <View style={s.authBody}>
          <Text style={s.h1}>Regístrate</Text>
          <Text style={s.lead}>Para contratar servicios y comprar refacciones.</Text>
          <Field label="Nombre" value={form.name} onChangeText={set("name", maskName)} placeholder="Ana García" />
          <Field label="Correo" value={form.email} keyboard="email-address" onChangeText={set("email")} placeholder="ana.garcia@gmail.com" />
          <Field label="Teléfono" value={form.phone} keyboard="number-pad" maxLength={12} onChangeText={set("phone", maskPhone)} placeholder="653 120 4488" />
          <Field label="Contraseña" value={form.password} secure onChangeText={set("password")} />
          <Text style={s.note}>Mínimo 8 caracteres. Solo Gmail, Outlook, Hotmail, Live, iCloud o Yahoo.</Text>
          {!!error && <Text style={s.err}>{error}</Text>}
          <Btn title="Crear cuenta" onPress={() => {
            const message = app.register(form);
            setError(message);
            if (!message) nav.reset("inicio");
          }} />
          <Btn title="Ya tengo cuenta" kind="ghost" onPress={() => nav.reset("entrar")} />
        </View>
      </View>
    </Shell>
  );
}
