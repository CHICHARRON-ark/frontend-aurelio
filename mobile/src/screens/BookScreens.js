import { useState } from "react";
import { Text, View } from "react-native";
import { useApp } from "../store";
import { Back, Btn, Chip, Field, Pill, Shell, money, s, useNav } from "../ui";

const HOURS = ["9:00", "10:00", "11:00", "16:30", "18:00"];

function nextDays(count) {
  const fmt = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short" });
  return Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const label = fmt.format(date).replace(".", "");
    if (i === 0) return `Hoy · ${label}`;
    if (i === 1) return `Mañana · ${label}`;
    return label;
  });
}

export function Domicilio() {
  const app = useApp();
  const nav = useNav();
  const days = nextDays(4);
  const [day, setDay] = useState(days[1]);
  const [hour, setHour] = useState("10:00");
  const [address, setAddress] = useState(app.me?.address || "");
  const [error, setError] = useState("");
  const draft = app.state.draft;
  const tech = app.techById(draft?.techId);
  if (!draft?.techId) return <Shell><Back label="Contratar" /><Text style={s.lead}>Elige un servicio antes de agendar.</Text></Shell>;
  return (
    <Shell>
      <Back label="Contratar" />
      <Text style={s.kicker}>Paso 1 de 2 · a domicilio</Text>
      <Text style={s.h1}>¿Dónde y cuándo?</Text>
      <Text style={s.lead}>{draft.service} con {tech?.name}. Precio base {money(draft.price)}.</Text>
      <Field label="Dirección en San Luis Río Colorado" value={address} onChangeText={setAddress} placeholder="Calle, número y colonia" />
      <Text style={s.label}>Día</Text>
      <View style={s.chips}>{days.map((d) => <Chip key={d} label={d} on={day === d} onPress={() => setDay(d)} />)}</View>
      <Text style={s.label}>Hora</Text>
      <View style={s.chips}>{HOURS.map((h) => <Chip key={h} label={h} on={hour === h} onPress={() => setHour(h)} />)}</View>
      {!!error && <Text style={s.err}>{error}</Text>}
      <Btn title="Continuar" onPress={() => {
        if (!address.trim()) { setError("Escribe la dirección."); return; }
        app.setDraft({ address, when: `${day} · ${hour}`, home: true });
        nav.push("precio");
      }} />
    </Shell>
  );
}

export function Local() {
  const app = useApp();
  const nav = useNav();
  const days = nextDays(3);
  const [day, setDay] = useState(days[1]);
  const [hour, setHour] = useState("11:00");
  const draft = app.state.draft;
  const tech = app.techById(draft?.techId);
  if (!draft?.techId) return <Shell><Back label="Contratar" /><Text style={s.lead}>Elige un servicio antes de agendar.</Text></Shell>;
  return (
    <Shell>
      <Back label="Contratar" />
      <Text style={s.kicker}>Paso 1 de 2 · en el local</Text>
      <Text style={s.h1}>En su punto de atención</Text>
      <Text style={s.lead}>{draft.service} con {tech?.name}. Precio base {money(draft.price)}.</Text>
      <View style={s.card}>
        <Text style={s.kicker}>El servicio es aquí</Text>
        <Text style={s.cardTitle}>{tech?.place}</Text>
        <Text style={s.small}>San Luis Río Colorado, Sonora</Text>
      </View>
      <Text style={s.label}>Día</Text>
      <View style={s.chips}>{days.map((d) => <Chip key={d} label={d} on={day === d} onPress={() => setDay(d)} />)}</View>
      <Text style={s.label}>Hora</Text>
      <View style={s.chips}>{HOURS.map((h) => <Chip key={h} label={h} on={hour === h} onPress={() => setHour(h)} />)}</View>
      <Btn title="Continuar" onPress={() => { app.setDraft({ when: `${day} · ${hour}`, home: false, address: tech?.place }); nav.push("precio"); }} />
    </Shell>
  );
}

export function Precio() {
  const app = useApp();
  const nav = useNav();
  const [error, setError] = useState("");
  const draft = app.state.draft;
  const tech = app.techById(draft?.techId);
  if (!draft?.service) return <Shell><Back label="Contratar" /><Text style={s.lead}>No hay una cita por confirmar.</Text></Shell>;
  const price = draft.price;
  const commission = Math.round(price * 0.1);
  const labor = price - commission;
  return (
    <Shell>
      <Back label="Contratar" />
      <Text style={s.kicker}>Paso 2 de 2</Text>
      <Text style={s.h1}>Revisa el precio</Text>
      <View style={s.card}>
        <Text style={s.cardTitle}>{tech?.name}</Text>
        <Text style={s.small}>{draft.service} · {draft.home ? "a domicilio" : "en su local"}</Text>
        <Text style={s.small}>{draft.when}</Text>
        <Text style={s.small}>{draft.address || tech?.place}</Text>
      </View>
      <Text style={s.sec}>Desglose del precio base</Text>
      <View style={s.card}>
        <View style={s.row}><Text>Mano de obra</Text><Text style={s.cardTitle}>{money(labor)}</Text></View>
        <View style={s.row}><Text>Comisión 10%</Text><Text style={s.cardTitle}>{money(commission)}</Text></View>
        <View style={s.row}><Text style={s.cardTitle}>Total</Text><Text style={s.cardTitle}>{money(price)}</Text></View>
      </View>
      <Text style={s.note}>Pagas {money(price)} cuando el trabajo quede terminado. La comisión ya va incluida.</Text>
      {app.debt && <Text style={s.err}>Tienes “{app.debt.service}” terminada y sin pagar. Esta cita no se crea hasta saldarla.</Text>}
      {!!error && <Text style={s.err}>{error}</Text>}
      <Btn title={`Agendar por ${money(price)}`} onPress={() => {
        const result = app.schedule();
        if (result === "debt") { nav.push("no-agendo"); return; }
        if (result) { setError(result); return; }
        nav.reset("citas");
      }} />
      <Btn title="Corregir datos" kind="ghost" onPress={nav.back} />
    </Shell>
  );
}

export function NoAgendo() {
  const app = useApp();
  const nav = useNav();
  const debt = app.debt;
  if (!debt) {
    return (
      <Shell>
        <Back label="Citas" />
        <Text style={s.lead}>Ya no tienes un servicio sin pagar.</Text>
        <Btn title="Buscar un técnico" onPress={() => nav.reset("inicio")} />
      </Shell>
    );
  }
  return (
    <Shell>
      <Back label="Contratar" />
      <Text style={s.h1}>No se agendó.</Text>
      <Text style={s.lead}>Primero hay que pagar el servicio que ya quedó terminado.</Text>
      <View style={s.card}>
        <Text style={s.kicker}>Sigue sin pagar</Text>
        <Text style={s.cardTitle}>{debt.service} · {money(debt.price)}</Text>
        <Text style={s.small}>{app.nameOf(debt.techId)} · {debt.when}</Text>
      </View>
      <Btn title={`Ir a pagar ${money(debt.price)}`} onPress={() => nav.push("pago")} />
      <Btn title="Volver a mis citas" kind="ghost" onPress={() => nav.reset("citas")} />
    </Shell>
  );
}

export function PagaPrimero() {
  const app = useApp();
  const nav = useNav();
  const debt = app.debt;
  if (!debt) {
    return (
      <Shell>
        <Back label="Contratar" />
        <Text style={s.lead}>Ya puedes contratar. No tienes servicios sin pagar.</Text>
        <Btn title="Ver técnicos" onPress={() => nav.reset("inicio")} />
      </Shell>
    );
  }
  return (
    <Shell>
      <Back label="Contratar" />
      <Text style={s.h1}>Primero paga el servicio terminado.</Text>
      <Text style={s.lead}>Tienes “{debt.service}” con {app.nameOf(debt.techId)} por {money(debt.price)}. No se crea otro pedido hasta pagarlo.</Text>
      <View style={s.card}>
        <View style={s.row}><Text style={s.cardTitle}>{debt.service}</Text><Pill kind="warn">Terminado</Pill></View>
        <Text style={s.small}>{app.nameOf(debt.techId)} · {debt.when}</Text>
        <Text style={s.price}>{money(debt.price)}</Text>
      </View>
      <Btn title={`Ir a pagar ${money(debt.price)}`} onPress={() => nav.push("pago")} />
    </Shell>
  );
}
