import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useApp } from "../store";
import { Back, Btn, Chip, Field, Pill, Shell, Steps, money, s, statusKind, statusLabel, useNav } from "../ui";
import { maskCard, maskCvc, maskExp } from "../validators";

export function Citas() {
  const app = useApp();
  const nav = useNav();
  const mine = app.state.orders.filter((o) => o.clientId === app.me?.id);
  const canCancel = (status) => ["por aceptar", "aceptado", "esperando"].includes(status);
  return (
    <Shell tab="citas">
      <Text style={s.h1}>Citas</Text>
      {mine.length === 0 && <Text style={s.note}>No tienes citas. Cuando agendes un servicio, aparece aquí.</Text>}
      {mine.map((o) => (
        <View key={o.id} style={[s.card, s.flat]}>
          <Pressable onPress={() => nav.push("cita", { id: o.id })}>
            <View style={s.row}><Text style={s.cardTitle}>{o.service}</Text><Text style={s.price}>{money(o.price)}</Text></View>
            <Text style={s.small}>{o.status === "esperando" ? "Sin técnico" : app.nameOf(o.techId)} · {o.when}{o.where === "en su local" ? " · en su local" : ""}</Text>
          </Pressable>
          <View style={[s.row, { marginTop: 8 }]}>
            <Pill kind={statusKind(o.status)}>{statusLabel(o.status)}</Pill>
            {o.status === "en camino" && <Text style={s.small}>Ya no se puede cancelar</Text>}
            {canCancel(o.status) && <Pressable onPress={() => nav.push("cancelar", { id: o.id })}><Text style={s.link}>Cancelar</Text></Pressable>}
            {o.status === "esperando" && <Pressable onPress={() => nav.push("cita", { id: o.id })}><Text style={s.link}>Elegir otro</Text></Pressable>}
            {o.status === "terminado" && !o.paid && <Pressable onPress={() => nav.push("cita", { id: o.id })}><Text style={s.link}>Pagar</Text></Pressable>}
          </View>
        </View>
      ))}
    </Shell>
  );
}

export function CitaDetalle() {
  const app = useApp();
  const nav = useNav();
  const order = app.state.orders.find((o) => o.id === nav.screen.params?.id);
  if (!order) return <Shell><Back label="Tu servicio" /><Text style={s.lead}>Esa cita ya no está.</Text></Shell>;
  const tech = app.techById(order.techId);
  const steps = ["por aceptar", "aceptado", "en camino", "en proceso", "terminado", "pagado"];
  const idx = steps.indexOf(order.status);
  if (order.status === "esperando") {
    const known = app.state.techs.find((t) => t.id === order.techId);
    const oficio = order.oficio || known?.oficio;
    const options = app.state.techs.filter((t) => t.oficio === oficio && t.id !== order.techId && !app.state.hiddenTechs.includes(t.id) && t.services.length);
    return (
      <Shell>
        <Back label="Tu servicio" />
        <Text style={s.err}>Esperando técnico. {order.reason ? `Motivo: ${order.reason}.` : "El técnico no escribió motivo."}</Text>
        <View style={s.card}>
          <Text style={s.kicker}>{order.when}</Text>
          <Text style={s.h1}>{order.service}</Text>
          <Text style={s.small}>Precio base {money(order.price)} · {order.where}{"\n"}{order.address}</Text>
        </View>
        {options.map((t) => (
          <Pressable key={t.id} style={s.card} onPress={() => { app.assignTech(order.id, t.id); nav.reset("citas"); }}>
            <Text style={s.cardTitle}>Elegir a {t.name}</Text>
            <Text style={s.small}>{t.oficio} · {t.rating} · {t.jobs} servicios</Text>
          </Pressable>
        ))}
        <Btn title="Cancelar pedido" kind="danger" onPress={() => nav.push("cancelar", { id: order.id })} />
      </Shell>
    );
  }
  return (
    <Shell>
      <Back label="Tu servicio" />
      <View style={s.card}>
        <Text style={s.kicker}>{order.when} · {order.where}</Text>
        <Text style={s.h1}>{order.service}</Text>
        <Text style={s.small}>{tech?.name || app.nameOf(order.techId)} · {order.address}</Text>
        <Text style={s.price}>Precio base {money(order.price)}</Text>
      </View>
      {idx >= 0 && <Steps items={steps.map((title, i) => ({ title: statusLabel(title), state: i < idx ? "done" : i === idx ? "on" : "" }))} />}
      {order.status === "terminado" && !order.paid && <Btn title="Sí, el trabajo quedó listo" onPress={() => nav.push("pago")} />}
      {order.paid && !app.state.reviews.some((r) => r.orderId === order.id) && <Btn title="Calificar" onPress={() => nav.push("calificar", { id: order.id })} />}
      {["por aceptar", "aceptado", "esperando"].includes(order.status) && <Btn title="Cancelar pedido" kind="danger" onPress={() => nav.push("cancelar", { id: order.id })} />}
      {["en camino", "en proceso", "terminado", "pagado"].includes(order.status) && <Text style={s.note}>A partir de En camino ya no existe el botón de cancelar. El seguimiento es por estados, no por mapa.</Text>}
    </Shell>
  );
}

export function Cancelar() {
  const app = useApp();
  const nav = useNav();
  const order = app.state.orders.find((o) => o.id === nav.screen.params?.id && o.clientId === app.me?.id);
  if (!order) return <Shell><Back label="Tu servicio" /><Text style={s.lead}>Esa cita ya no está.</Text></Shell>;
  const allowed = ["por aceptar", "aceptado", "esperando"].includes(order.status);
  return (
    <Shell>
      <Back label="Tu servicio" />
      <View style={s.card}>
        <Text style={s.kicker}>{order.when} · {order.where}</Text>
        <Text style={s.h1}>{order.service}</Text>
        <Text style={s.small}>{order.techId ? app.nameOf(order.techId) : "Sin técnico"} · {money(order.price)}</Text>
      </View>
      <Text style={s.h1}>¿Cancelar la cita?</Text>
      <Text style={s.lead}>{allowed ? "Pasará a Cancelado y el técnico dejará de verla como trabajo activo." : "Esta cita ya va en camino o está cerrada, así que no se puede cancelar."}</Text>
      {allowed && <Btn title="Sí, cancelar cita" kind="danger" onPress={() => { app.cancelOrder(order.id); nav.reset("citas"); }} />}
      <Btn title="No, volver" kind="ghost" onPress={nav.back} />
    </Shell>
  );
}

export function Pago() {
  const app = useApp();
  const nav = useNav();
  const parts = app.state.cart || null;
  const order = parts ? null : app.debt;
  const product = parts ? app.state.products.find((p) => p.id === parts.productId) : null;
  const total = parts && product ? product.price * parts.qty : order?.price || 0;
  const [card, setCard] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState("");
  if (!parts && !order) {
    return (
      <Shell>
        <Back label="Pago" />
        <Text style={s.h1}>Nada por pagar</Text>
        <Text style={s.lead}>No hay un servicio terminado ni un carrito pendiente.</Text>
        <Btn title="Ver mis citas" onPress={() => nav.reset("citas")} />
      </Shell>
    );
  }
  return (
    <Shell>
      <Back label="Pago" />
      <View style={s.total}>
        <Text style={s.kicker}>Total a pagar</Text>
        <Text style={s.big}>{money(total)}</Text>
        <Text style={s.small}>{parts ? `${product?.name} · refacción · comisión $0` : `${order.service} · servicio terminado`}</Text>
      </View>
      {!!error && <Text style={s.err}>{error}</Text>}
      <Text style={s.note}>Stripe en modo de pruebas. ServiFix no guarda el número. Para un pago exitoso usa 4242 4242 4242 4242.</Text>
      <Field label="Número" value={card} keyboard="number-pad" placeholder="4242 4242 4242 4242" onChangeText={(v) => setCard(maskCard(v))} />
      <Field label="Vence" value={exp} keyboard="number-pad" placeholder="MM/AA" maxLength={5} onChangeText={(v) => setExp(maskExp(v))} />
      <Field label="CVC" value={cvc} keyboard="number-pad" placeholder="123" maxLength={4} onChangeText={(v) => setCvc(maskCvc(v))} />
      <Btn title={`Pagar ${money(total)}`} onPress={() => {
        const message = app.pay(parts ? { card, exp, cvc, parts } : { card, exp, cvc, orderId: order.id });
        setError(message);
        if (!message) {
          if (parts) nav.reset("perfil");
          else nav.open("calificar", { id: order.id }, "citas");
        }
      }} />
    </Shell>
  );
}

export function Calificar() {
  const app = useApp();
  const nav = useNav();
  const id = nav.screen.params?.id;
  const order = app.state.orders.find((o) => o.id === id && o.clientId === app.me?.id)
    || app.state.orders.find((o) => o.clientId === app.me?.id && o.paid && !app.state.reviews.some((r) => r.orderId === o.id));
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  if (!order) {
    return (
      <Shell>
        <Back label="Tu servicio" />
        <Text style={s.h1}>Nada por calificar</Text>
        <Text style={s.lead}>Solo se reseña un servicio que ya pagaste y que todavía no tiene comentario.</Text>
      </Shell>
    );
  }
  return (
    <Shell>
      <Back label="Tu servicio" />
      <View style={s.card}>
        <Text style={s.kicker}>{order.when} · pagado</Text>
        <Text style={s.h1}>{order.service}</Text>
        <Text style={s.small}>{app.nameOf(order.techId)} · {money(order.price)}</Text>
      </View>
      <Text style={s.h1}>¿Cómo estuvo {app.nameOf(order.techId)}?</Text>
      <View style={s.chips}>
        {[1, 2, 3, 4, 5].map((n) => <Chip key={n} label={`${n} ★`} on={stars === n} onPress={() => setStars(n)} />)}
      </View>
      <TextInput style={[s.input, { marginTop: 12, minHeight: 80 }]} multiline placeholder="Cuéntanos cómo te fue" placeholderTextColor="#667774" value={text} onChangeText={setText} />
      {!!error && <Text style={s.err}>{error}</Text>}
      <Btn title="Enviar reseña" onPress={() => {
        const message = app.addReview(order.id, stars, text);
        setError(message);
        if (!message) nav.reset("citas");
      }} />
      <Btn title="Ahora no" kind="ghost" onPress={() => nav.reset("inicio")} />
    </Shell>
  );
}

export function Avisos() {
  const app = useApp();
  const nav = useNav();
  const items = app.alerts();
  return (
    <Shell tab="inicio">
      <View style={s.row}>
        <Text style={s.h1}>Avisos</Text>
        <Pressable onPress={() => nav.reset("inicio")}><Text style={s.link}>Inicio</Text></Pressable>
      </View>
      {items.length === 0 && <Text style={s.note}>No tienes avisos nuevos.</Text>}
      {items.map((item) => (
        <Pressable key={item.id} style={s.card} onPress={() => nav.push(item.to, item.params)}>
          <Text style={s.cardTitle}>{item.title}</Text>
          <Text style={s.small}>{item.body}</Text>
        </Pressable>
      ))}
    </Shell>
  );
}
