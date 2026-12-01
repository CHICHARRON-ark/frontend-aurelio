import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useApp } from "../store";
import { Back, Btn, Chip, Field, Pill, Shell, Stars, money, s, statusKind, statusLabel, useNav } from "../ui";
import { digitsOnly, maskLabel } from "../validators";

const AGENDA = new Set(["por aceptar", "aceptado", "en camino", "en proceso", "terminado", "esperando"]);

export function Pedidos() {
  const app = useApp();
  const nav = useNav();
  const tech = app.myTech;
  const mine = app.state.orders.filter((o) => o.techId === tech?.id);
  const fresh = mine.filter((o) => o.status === "por aceptar").length;
  return (
    <Shell tab="pedidos">
      <Text style={s.kicker}>App del técnico</Text>
      <View style={s.row}>
        <Text style={s.h1}>Pedidos</Text>
        <Pill kind="warn">{fresh} nuevo{fresh === 1 ? "" : "s"}</Pill>
      </View>
      <Text style={s.lead}>{tech?.name} · el aviso entra en cuanto el usuario agenda.</Text>
      {mine.length === 0 && <Text style={s.note}>Cuando un cliente agende contigo, el pedido aparece aquí.</Text>}
      {mine.map((o) => (
        <Pressable key={o.id} style={[s.card, s.flat]} onPress={() => nav.push(o.status === "por aceptar" ? "pedido" : "estado", { id: o.id })}>
          <View style={s.row}>
            <Text style={[s.cardTitle, { flex: 1 }]}>{o.service} · {money(o.price)}</Text>
            <Pill kind={statusKind(o.status)}>{statusLabel(o.status)}</Pill>
          </View>
          <Text style={s.small}>{app.nameOf(o.clientId)} · {o.when} · {o.where}{"\n"}{o.address}</Text>
        </Pressable>
      ))}
    </Shell>
  );
}

export function PedidoNuevo() {
  const app = useApp();
  const nav = useNav();
  const order = app.state.orders.find((o) => o.id === nav.screen.params?.id && o.techId === app.myTech?.id);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  if (!order) return <Shell><Back label="Pedido" /><Text style={s.lead}>Ese pedido ya no está por aceptar.</Text></Shell>;
  const receive = order.price - Math.round(order.price * 0.1);
  return (
    <Shell>
      <Back label="Pedido nuevo" />
      <View style={s.card}>
        <Text style={s.kicker}>Por aceptar</Text>
        <Text style={s.h1}>{order.service}</Text>
        <Text style={s.small}>{app.nameOf(order.clientId)} · {order.when}{"\n"}{order.where} · {order.address}</Text>
        <Text style={s.price}>Precio base {money(order.price)} · tú recibes {money(receive)} si se paga</Text>
      </View>
      <Field label="Motivo, solo si rechazas" value={msg} onChangeText={setMsg} placeholder="No puedo en ese horario" />
      {!!error && <Text style={s.err}>{error}</Text>}
      <Btn title="Aceptar pedido" onPress={() => { const message = app.acceptOrder(order.id); setError(message); if (!message) nav.reset("pedidos"); }} />
      <Btn title="Rechazar" kind="danger" onPress={() => { const message = app.rejectOrder(order.id, msg); setError(message); if (!message) nav.reset("pedidos"); }} />
    </Shell>
  );
}

export function Estado() {
  const app = useApp();
  const nav = useNav();
  const order = app.state.orders.find((o) => o.id === nav.screen.params?.id && o.techId === app.myTech?.id);
  const labels = ["aceptado", "en camino", "en proceso", "terminado"];
  const step = Math.max(0, labels.indexOf(order?.status));
  if (!order) return <Shell><Back label="Estado" /><Text style={s.lead}>Esa cita no está en tus pedidos.</Text></Shell>;
  return (
    <Shell>
      <Back label="Estado" />
      <Text style={s.h1}>{order.service} · {app.nameOf(order.clientId)}</Text>
      <Text style={s.lead}>{order.when} · {order.address}. Ahora: {statusLabel(order.status)}.</Text>
      {labels.map((label, i) => (
        <View key={label} style={[s.card, i < step && { opacity: 0.7 }]}>
          <View style={s.row}>
            <Text style={s.cardTitle}>{statusLabel(label)}</Text>
            {i === step && <Pill kind="info">Actual</Pill>}
            {i < step && <Pill kind="ok">Hecho</Pill>}
          </View>
        </View>
      ))}
      {labels.includes(order.status) && labels.indexOf(order.status) < 3 ? (
        <Btn title={`Marcar ${statusLabel(labels[step + 1])}`} onPress={() => app.advance(order.id)} />
      ) : (
        <Text style={s.okbox}>{order.status === "pagado" ? "El cliente ya pagó." : "Terminado. El pago lo registra el cliente."}</Text>
      )}
    </Shell>
  );
}

export function Publicar() {
  const app = useApp();
  const nav = useNav();
  const tech = app.myTech;
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [mode, setMode] = useState("A domicilio");
  const [place, setPlace] = useState(tech?.place || "");
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  return (
    <Shell tab="publicar">
      <Text style={s.h1}>Nuevo servicio</Text>
      <Text style={s.lead}>Se publica en tu perfil y en la búsqueda de los clientes.</Text>
      <Field label="Nombre" value={name} onChangeText={(v) => setName(maskLabel(v))} placeholder="Ejemplo: Cambio de contacto" />
      <Field label="Precio base" value={price} keyboard="number-pad" onChangeText={(v) => setPrice(digitsOnly(v, 6))} />
      <Text style={s.label}>Modalidad</Text>
      <View style={s.chips}>
        {["A domicilio", "En mi punto de atención"].map((m) => <Chip key={m} label={m} on={mode === m} onPress={() => setMode(m)} />)}
      </View>
      <Field label="Punto de atención" value={place} onChangeText={setPlace} />
      <Btn title="Publicar servicio" onPress={() => {
        const message = app.publishService(tech?.id, { name, time: "1 h", home: mode === "A domicilio", price, place });
        setError(message);
        setSaved(message ? "" : `${name.trim()} quedó publicado a ${money(Number(String(price).replace(/\D/g, "")))}.`);
        if (!message) setName("");
      }} />
      {!!error && <Text style={s.err}>{error}</Text>}
      {!!saved && <Text style={s.okbox}>{saved}</Text>}
      <Btn title="Publicar una refacción" kind="ghost" onPress={() => nav.push("refaccion")} />
    </Shell>
  );
}

export function Refaccion() {
  const app = useApp();
  const tech = app.myTech;
  const [name, setName] = useState("");
  const [category, setCategory] = useState(app.state.categories[0] || "Electricidad");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [place, setPlace] = useState(tech?.place || "");
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  return (
    <Shell>
      <Back label="Publicar" />
      <Text style={s.h1}>Nueva refacción</Text>
      <Field label="Nombre" value={name} onChangeText={(v) => setName(maskLabel(v))} />
      <Text style={s.label}>Categoría</Text>
      <View style={s.chips}>
        {app.state.categories.map((item) => <Chip key={item} label={item} on={category === item} onPress={() => setCategory(item)} />)}
      </View>
      <Field label="Precio" value={price} keyboard="number-pad" onChangeText={(v) => setPrice(digitsOnly(v, 6))} />
      <Field label="Existencias" value={stock} keyboard="number-pad" onChangeText={(v) => setStock(digitsOnly(v, 4))} />
      <Field label="Dónde la recogen" value={place} onChangeText={setPlace} />
      <Btn title="Publicar producto" onPress={() => {
        const message = app.publishPart(tech?.id, { name, category, price, stock, place });
        setError(message);
        setSaved(message ? "" : `${name.trim()} ya está en la tienda.`);
        if (!message) { setName(""); setPrice(""); setStock(""); }
      }} />
      {!!error && <Text style={s.err}>{error}</Text>}
      {!!saved && <Text style={s.okbox}>{saved}</Text>}
    </Shell>
  );
}

export function Agenda() {
  const app = useApp();
  const techId = app.myTech?.id;
  const rows = app.state.orders.filter((o) => o.techId === techId && AGENDA.has(o.status));
  const groups = [];
  rows.forEach((order) => {
    const [day, time] = String(order.when).split(" · ");
    const found = groups.find((group) => group.day === day);
    const item = { ...order, time: time || order.when };
    if (found) found.items.push(item);
    else groups.push({ day, items: [item] });
  });
  return (
    <Shell tab="agenda">
      <Text style={s.h1}>Agenda</Text>
      <Text style={s.lead}>Citas abiertas, agrupadas por el día que eligió el cliente.</Text>
      {groups.length === 0 && <View style={s.card}><Text>No tienes citas abiertas.</Text></View>}
      {groups.map((group) => (
        <View key={group.day}>
          <Text style={s.sec}>{group.day}</Text>
          {group.items.map((order) => (
            <View key={order.id} style={s.card}>
              <View style={s.row}>
                <Text style={[s.cardTitle, { flex: 1 }]}>{order.time} · {order.service}</Text>
                <Pill kind={statusKind(order.status)}>{statusLabel(order.status)}</Pill>
              </View>
              <Text style={s.small}>{app.nameOf(order.clientId)} · {order.where} · {order.address} · {money(order.price)}</Text>
            </View>
          ))}
        </View>
      ))}
    </Shell>
  );
}

export function Ganancias() {
  const app = useApp();
  const techId = app.myTech?.id;
  const services = app.state.orders.filter((o) => o.techId === techId && o.paid);
  const parts = app.state.payments.filter((p) => p.techId === techId && p.kind === "refaccion" && p.status === "Pagado");
  const lines = [
    ...services.map((order) => {
      const commission = Math.round(order.price * 0.1);
      return { id: order.id, title: order.service, who: app.nameOf(order.clientId), total: order.price, commission, receive: order.price - commission, part: false };
    }),
    ...parts.map((payment) => ({ id: payment.id, title: payment.concept.replace(" · refacción", ""), who: app.nameOf(payment.clientId), total: payment.total, commission: 0, receive: payment.total, part: true })),
  ];
  const total = lines.reduce((sum, line) => sum + line.receive, 0);
  const reviews = app.state.reviews.filter((review) => review.techId === techId);
  return (
    <Shell tab="ganancias">
      <Text style={s.h1}>Ganancias</Text>
      <View style={s.total}>
        <Text style={s.kicker}>Por recibir de lo ya pagado</Text>
        <Text style={s.big}>{money(total)}</Text>
        <Text style={s.small}>La comisión es 10% del servicio y $0 en refacciones.</Text>
      </View>
      {lines.map((line) => (
        <View key={line.id} style={s.card}>
          <View style={s.row}><Text style={s.cardTitle}>{line.title}</Text><Pill kind="ok">Pagado</Pill></View>
          <Text style={s.small}>{line.who} · {money(line.total)}{line.part ? " · refacción" : ""} · comisión {money(line.commission)} · tú recibes {money(line.receive)}</Text>
        </View>
      ))}
      <Text style={s.sec}>Reseñas</Text>
      {reviews.length === 0 && <View style={s.card}><Text>Todavía no hay reseñas de pedidos pagados.</Text></View>}
      {reviews.map((review) => (
        <View key={review.id} style={s.card}>
          <Stars value={review.stars} />
          <Text style={s.cardTitle}>{app.nameOf(review.clientId)}</Text>
          <Text style={s.small}>{review.text}</Text>
        </View>
      ))}
    </Shell>
  );
}

export function PerfilTecnico() {
  const app = useApp();
  const nav = useNav();
  const tech = app.myTech;
  const me = app.me;
  return (
    <Shell tab="perfil-tecnico">
      <Text style={s.h1}>{tech?.name || me?.name}</Text>
      <Text style={s.lead}>{tech?.oficio} verificado{"\n"}{me?.email} · {tech?.phone || me?.phone}</Text>
      <View style={s.card}>
        <Text style={s.kicker}>Zona</Text>
        <Text>{tech?.zone}</Text>
      </View>
      <View style={s.card}>
        <Text style={s.kicker}>Punto de atención</Text>
        <Text style={s.cardTitle}>{tech?.place}</Text>
        <Text style={s.small}>San Luis Río Colorado</Text>
      </View>
      <Text style={s.sec}>Servicios publicados</Text>
      {(tech?.services || []).map((service) => (
        <View key={service.id} style={s.card}>
          <View style={s.row}><Text style={s.cardTitle}>{service.name}</Text><Text style={s.price}>{money(service.price)}</Text></View>
          <Text style={s.small}>{service.home ? "A domicilio" : "En su local"} · {service.time}</Text>
        </View>
      ))}
      <Btn title="Cerrar sesión" kind="ghost" onPress={() => { app.logout(); nav.reset("entrar"); }} />
    </Shell>
  );
}
