import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useApp } from "../store";
import { Back, Btn, Chip, Field, Pill, Shell, money, s, useNav } from "../ui";
import { digitsOnly, maskLabel, maskName, maskPhone } from "../validators";

export function Perfil() {
  const app = useApp();
  const nav = useNav();
  const me = app.me;
  const application = app.state.applications.find((a) => a.userId === me?.id);
  const buys = app.state.payments.filter((p) => p.clientId === me?.id && p.kind === "refaccion" && p.status === "Pagado");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: me?.name || "", phone: me?.phone || "" });
  const [error, setError] = useState("");
  const rejected = application?.status === "rechazada";
  const pending = application?.status === "pendiente";
  return (
    <Shell tab="perfil">
      <Text style={s.h1}>{me?.name}</Text>
      <Text style={s.lead}>{me?.email} · {me?.phone}</Text>
      {editing ? (
        <View>
          <Field label="Nombre" value={form.name} onChangeText={(v) => setForm({ ...form, name: maskName(v) })} />
          <Field label="Teléfono" value={form.phone} keyboard="number-pad" maxLength={12} onChangeText={(v) => setForm({ ...form, phone: maskPhone(v) })} />
          {!!error && <Text style={s.err}>{error}</Text>}
          <Btn title="Guardar" onPress={() => {
            const message = app.updateProfile(form);
            setError(message);
            if (!message) setEditing(false);
          }} />
        </View>
      ) : (
        <Btn title="Editar datos" kind="ghost" onPress={() => { setForm({ name: me?.name || "", phone: me?.phone || "" }); setEditing(true); }} />
      )}
      <Text style={s.sec}>Compras de refacciones</Text>
      {buys.length === 0 && <Text style={s.note}>Todavía no has pagado refacciones.</Text>}
      {buys.map((buy) => (
        <View key={buy.id} style={s.card}>
          <Text style={s.small}>{buy.concept} · {money(buy.total)} · pagado · recoges con {app.nameOf(buy.techId)}</Text>
        </View>
      ))}
      <Text style={s.sec}>Trabajar como técnico</Text>
      {!application && <Text style={s.lead}>Si quieres publicar servicios, envía tu oficio y una identificación.</Text>}
      {application && (
        <View style={s.card}>
          <Pill kind={rejected ? "bad" : pending ? "warn" : "ok"}>{application.status}</Pill>
          <Text style={s.small}>{rejected ? `Rechazada. ${application.reason}` : pending ? "La solicitud está en revisión. Sigues como cliente." : "Tu solicitud fue aprobada. Cierra sesión y entra de nuevo."}</Text>
        </View>
      )}
      <Btn title={rejected ? "Corregir solicitud" : pending ? "Ver solicitud" : "Quiero ser técnico"} onPress={() => nav.push("oficio")} />
      <Btn title="Cerrar sesión" kind="ghost" onPress={() => { app.logout(); nav.reset("entrar"); }} />
    </Shell>
  );
}

export function Oficio() {
  const app = useApp();
  const nav = useNav();
  const saved = app.state.applicationDraft;
  const [form, setForm] = useState({
    oficio: saved?.oficio || "",
    phone: saved?.phone || app.me?.phone || "",
    zone: saved?.zone || "",
    photo: saved?.photo || "",
    idFile: saved?.idFile || "",
  });
  const [error, setError] = useState("");
  return (
    <Shell>
      <Back label="Ser técnico" />
      <Text style={s.kicker}>Paso 1 de 2</Text>
      <Text style={s.h1}>Tu oficio</Text>
      <Field label="Oficio" value={form.oficio} onChangeText={(v) => setForm((f) => ({ ...f, oficio: maskLabel(v) }))} placeholder="Ejemplo: Jardinero" />
      <Field label="Teléfono" value={form.phone} keyboard="number-pad" maxLength={12} onChangeText={(v) => setForm((f) => ({ ...f, phone: maskPhone(v) }))} />
      <Field label="Zona" value={form.zone} onChangeText={(v) => setForm((f) => ({ ...f, zone: v }))} placeholder="Colonia donde atiendes" />
      <Text style={s.label}>Foto de perfil</Text>
      <Pressable style={s.ghost} onPress={() => setForm((f) => ({ ...f, photo: "perfil.jpg" }))}>
        <Text style={s.ghostText}>{form.photo || "Adjuntar foto"}</Text>
      </Pressable>
      <Text style={s.label}>Identificación oficial</Text>
      <Pressable style={s.ghost} onPress={() => setForm((f) => ({ ...f, idFile: "ine-frente.jpg" }))}>
        <Text style={s.ghostText}>{form.idFile || "Adjuntar identificación"}</Text>
      </Pressable>
      {!!form.idFile && <Text style={s.note}>{form.idFile} · solo la ve el administrador</Text>}
      {!!error && <Text style={s.err}>{error}</Text>}
      <Btn title="Continuar a servicios" onPress={() => {
        if (!form.oficio.trim() || !form.phone.trim() || !form.zone.trim() || !form.idFile) {
          setError("Faltan el oficio, el teléfono, la zona o la identificación.");
          return;
        }
        app.setApplicationDraft({ ...saved, ...form });
        nav.push("servicios");
      }} />
    </Shell>
  );
}

export function ServiciosTecnico() {
  const app = useApp();
  const nav = useNav();
  const saved = app.state.applicationDraft;
  const [place, setPlace] = useState(saved?.place || "");
  const [services, setServices] = useState(saved?.services?.length ? saved.services : [{ name: "", price: "", home: true }]);
  const [error, setError] = useState("");
  const update = (index, patch) => setServices((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  return (
    <Shell>
      <Back label="Ser técnico" />
      <Text style={s.kicker}>Paso 2 de 2</Text>
      <Text style={s.h1}>Servicios y precio</Text>
      <Text style={s.lead}>Cada servicio lleva precio base y si sales a domicilio o atiendes en tu local.</Text>
      {services.map((service, index) => (
        <View key={index} style={s.card}>
          <Field label="Servicio" value={service.name} onChangeText={(v) => update(index, { name: maskLabel(v) })} placeholder="Ejemplo: Corte de pasto" />
          <Field label="Precio base" value={String(service.price)} keyboard="number-pad" onChangeText={(v) => update(index, { price: digitsOnly(v, 6) })} />
          <View style={s.chips}>
            <Chip label="A domicilio" on={service.home} onPress={() => update(index, { home: true })} />
            <Chip label="En mi local" on={!service.home} onPress={() => update(index, { home: false })} />
          </View>
        </View>
      ))}
      <Btn title="Agregar otro servicio" kind="ghost" onPress={() => setServices((rows) => [...rows, { name: "", price: "", home: true }])} />
      <Field label="Punto de atención" value={place} onChangeText={setPlace} placeholder="Calle y colonia" />
      {!!error && <Text style={s.err}>{error}</Text>}
      <Btn title="Enviar solicitud" onPress={() => {
        const message = app.submitApplication({ ...saved, place, services });
        setError(message);
        if (!message) nav.reset("perfil");
      }} />
    </Shell>
  );
}

export function Rechazada() {
  const app = useApp();
  const nav = useNav();
  const application = app.state.applications.find((a) => a.userId === app.me?.id && a.status === "rechazada");
  return (
    <Shell>
      <View style={[s.avatar, { backgroundColor: "#a11f1f", marginVertical: 8 }]}><Text style={{ color: "#fff", fontWeight: "800" }}>!</Text></View>
      <Text style={s.h1}>Solicitud rechazada</Text>
      <View style={s.card}>
        <Text style={s.kicker}>Motivo del administrador</Text>
        <Text style={s.small}>{application?.reason || "No hay una solicitud rechazada en tu cuenta."}</Text>
        {!!application?.at && <Text style={s.small}>{application.at}</Text>}
      </View>
      <Text style={s.lead}>Puedes corregir los datos y reenviar. Mientras tanto sigues como cliente.</Text>
      <Btn title="Corregir y reenviar" onPress={() => nav.push("oficio")} />
      <Btn title="Volver al perfil" kind="ghost" onPress={() => nav.reset("perfil")} />
    </Shell>
  );
}
