import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useApp } from "../store";
import { Icon } from "../icons";
import { Back, Btn, Chip, Shell, Stars, money, s, useNav } from "../ui";

const CATS = [
  ["bolt", "Electricista", "Luz, contactos, cortos"],
  ["wrench", "Mecánico", "Batería y fallas"],
  ["leaf", "Jardinero", "Poda, pasto, riego"],
  ["drop", "Plomero", "Fugas, llaves, destapes"],
];

function TechRow({ tech, onPress }) {
  const app = useApp();
  return (
    <Pressable style={s.card} onPress={onPress}>
      <View style={s.who}>
        <View style={[s.avatar, s.avatarSm]}><Text style={s.avatarText}>{tech.initials}</Text></View>
        <View style={s.flex}>
          <Text style={s.cardTitle}>{tech.name}</Text>
          <Text style={s.small}>{tech.oficio} · {app.modality(tech)}</Text>
          <View style={s.row}>
            <Stars value={tech.rating} />
            <Text style={s.small}>{tech.rating} · desde {money(app.fromPrice(tech))}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export function Inicio() {
  const app = useApp();
  const nav = useNav();
  const alerts = app.alerts();
  const query = app.state.filters.query.trim();
  const found = query ? app.searchTechs("Todos") : [];
  const featured = [...app.state.techs]
    .filter((t) => !app.state.hiddenTechs.includes(t.id) && t.services.length)
    .sort((a, b) => b.rating - a.rating || b.jobs - a.jobs)
    .slice(0, 3);
  const first = app.me?.name?.split(" ")[0] || "";
  return (
    <Shell tab="inicio">
      <View style={s.hero}>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={s.hello}>Hola, {first}</Text>
            <Text style={s.heroTitle}>¿Qué necesitas resolver hoy?</Text>
          </View>
          <Pressable style={s.sq} onPress={() => nav.push("avisos")}>
            <Icon name="bell" size={20} color="#ffffff" />
            {alerts.length > 0 && <View style={s.badge}><Text style={s.badgeText}>{alerts.length}</Text></View>}
          </Pressable>
        </View>
        <View style={s.searchRow}>
          <TextInput
            style={s.search}
            placeholder="Ejemplo: fuga, luz, pasto"
            placeholderTextColor="#667774"
            value={app.state.filters.query}
            onChangeText={app.setQuery}
          />
          <Pressable style={s.sq} onPress={() => nav.push("filtros")}><Icon name="menu" size={18} color="#ffffff" /></Pressable>
        </View>
        <View style={s.loc}>
          <Icon name="pin" size={14} color="#ffffff" />
          <Text style={s.locText}>San Luis Río Colorado</Text>
        </View>
      </View>
      {found.map((t) => <TechRow key={t.id} tech={t} onPress={() => nav.push("tecnico", { id: t.id })} />)}
      {query && found.length === 0 && <Text style={s.note}>Nada coincide con “{query}”.</Text>}
      <View style={s.grid}>
        {CATS.map(([ico, name, desc]) => (
          <Pressable key={name} style={s.cat} onPress={() => nav.push("lista", { oficio: name })}>
            <View style={s.ico}><Icon name={ico} size={18} color="#0f5c56" /></View>
            <Text style={s.cardTitle}>{name}</Text>
            <Text style={s.small}>{desc}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={s.banner} onPress={() => nav.reset("tienda")}>
        <Text style={s.bannerKicker}>TIENDA SERVIFIX</Text>
        <Text style={s.bannerTitle}>Refacciones para recoger</Text>
        <Text style={{ color: "rgba(255,255,255,0.88)" }}>Precio y piezas visibles. Las recoges con el técnico. Sin envío a domicilio.</Text>
      </Pressable>
      <View style={s.row}>
        <Text style={s.sec}>Técnicos destacados</Text>
        <Pressable onPress={() => nav.push("lista", { oficio: "Todos" })}><Text style={s.link}>Ver todos</Text></Pressable>
      </View>
      {featured.map((t) => <TechRow key={t.id} tech={t} onPress={() => nav.push("tecnico", { id: t.id })} />)}
    </Shell>
  );
}

export function Filtros() {
  const app = useApp();
  const nav = useNav();
  const max = app.state.filters.maxPrice;
  const min = app.state.filters.minRating;
  const pass = app.state.techs.filter((t) => !app.state.hiddenTechs.includes(t.id) && t.services.length && app.fromPrice(t) <= max && t.rating >= min);
  return (
    <Shell>
      <Back label="Filtros" />
      <Text style={s.h1}>Afina la búsqueda</Text>
      <Text style={s.lead}>El precio y la calificación se aplican a todos los oficios en San Luis Río Colorado.</Text>
      <FieldNumber label="Precio base máximo" value={String(max)} onChange={(value) => app.setFilters({ maxPrice: Number(value.replace(/\D/g, "")) || 0 })} />
      <Text style={s.label}>Calificación mínima</Text>
      <View style={s.chips}>
        {[3, 4, 4.5, 5].map((n) => (
          <Chip key={n} label={n.toFixed(1)} on={min === n} onPress={() => app.setFilters({ minRating: n })} />
        ))}
      </View>
      <View style={s.card}>
        <Text style={s.cardTitle}>{pass.length} técnico{pass.length === 1 ? "" : "s"} coinciden</Text>
        <Text style={s.small}>{pass.length ? pass.map((t) => t.name.split(" ")[0]).join(", ") : "Nadie cumple las dos condiciones."}</Text>
      </View>
      <Btn title="Aplicar filtros" onPress={() => { app.setFilters({ active: true }); nav.open("lista", { oficio: "Todos" }); }} />
      <Btn title="Limpiar" kind="ghost" onPress={() => app.setFilters({ maxPrice: 400, minRating: 4, query: "", active: false })} />
    </Shell>
  );
}

function FieldNumber({ label, value, onChange }) {
  return (
    <View>
      <Text style={s.label}>{label}</Text>
      <TextInput style={s.input} keyboardType="number-pad" value={value} onChangeText={onChange} />
    </View>
  );
}

export function Lista() {
  const app = useApp();
  const nav = useNav();
  const trade = nav.screen.params?.oficio || "Todos";
  const [name, setName] = useState("");
  const list = app.searchTechs(trade).filter((t) => {
    const q = name.trim().toLowerCase();
    if (!q) return true;
    return [t.name, t.oficio, ...t.services.map((sv) => sv.name)].join(" ").toLowerCase().includes(q);
  });
  return (
    <Shell>
      <Back label={trade === "Todos" ? "Técnicos" : trade} />
      <Text style={s.lead}>
        {app.state.filters.active
          ? `${list.length} técnicos. Precio base hasta ${money(app.state.filters.maxPrice)} y calificación mínima de ${app.state.filters.minRating.toFixed(1)}.`
          : `${list.length} técnicos verificados${trade === "Todos" ? "" : " de este oficio"}.`}
      </Text>
      <TextInput style={s.input} placeholder="Buscar por nombre o servicio" placeholderTextColor="#667774" value={name} onChangeText={setName} />
      <View style={{ height: 10 }} />
      {list.map((t) => (
        <Pressable key={t.id} style={s.card} onPress={() => nav.push("tecnico", { id: t.id })}>
          <View style={s.who}>
            <View style={[s.avatar, s.avatarSm]}><Text style={s.avatarText}>{t.initials}</Text></View>
            <View style={s.flex}>
              <Text style={s.cardTitle}>{t.name}</Text>
              <Text style={s.small}>{t.oficio} · {t.services.some((sv) => sv.home) ? "sale a domicilio" : "solo en su local"}</Text>
              <Stars value={t.rating} />
              <Text style={s.small}>{t.rating} · {t.jobs} servicios</Text>
            </View>
          </View>
          <Text style={[s.price, { marginTop: 6 }]}>Desde {money(app.fromPrice(t))}</Text>
        </Pressable>
      ))}
      {list.length === 0 && <Text style={s.note}>Nadie coincide con esa búsqueda.</Text>}
    </Shell>
  );
}

export function Tecnico() {
  const app = useApp();
  const nav = useNav();
  const tech = app.techById(nav.screen.params?.id);
  const [selId, setSelId] = useState(tech?.services[0]?.id);
  if (!tech || !tech.services.length) {
    return <Shell><Back label="Técnico" /><Text style={s.lead}>No se encontró al técnico.</Text></Shell>;
  }
  const sel = tech.services.find((sv) => sv.id === selId) || tech.services[0];
  const reviews = app.state.reviews.filter((r) => r.techId === tech.id);
  const blocked = Boolean(app.debt);
  return (
    <Shell>
      <Back label={tech.oficio} />
      <View style={[s.who, { marginBottom: 8 }]}>
        <View style={s.avatar}><Text style={s.avatarText}>{tech.initials}</Text></View>
        <View style={s.flex}>
          <Text style={s.cardTitle}>{tech.name}</Text>
          <Text style={s.small}>Verificado · {tech.oficio}</Text>
          <Stars value={tech.rating} />
          <Text style={s.small}>{tech.rating} · {tech.jobs} servicios</Text>
        </View>
      </View>
      <Text style={s.lead}>{tech.bio}</Text>
      <Text style={s.sec}>Elige un servicio</Text>
      {tech.services.map((sv) => (
        <Pressable key={sv.id} style={[s.card, sel.id === sv.id && s.cardSel]} onPress={() => setSelId(sv.id)}>
          <View style={s.row}><Text style={s.cardTitle}>{sv.name}</Text><Text style={s.price}>{money(sv.price)}</Text></View>
          <Text style={s.small}>{sv.time} · {sv.home ? "A domicilio" : "En su local"}</Text>
        </Pressable>
      ))}
      <Text style={s.sec}>Reseñas</Text>
      {reviews.length === 0 && <Text style={s.note}>Todavía no hay reseñas de servicios pagados.</Text>}
      {reviews.map((review) => (
        <View key={review.id} style={s.card}>
          <Text style={s.cardTitle}>{app.nameOf(review.clientId)}</Text>
          <Stars value={review.stars} />
          <Text style={s.small}>{review.text}</Text>
        </View>
      ))}
      {blocked && <Text style={s.err}>Tienes “{app.debt.service}” terminada y sin pagar. Contratar no crea otro pedido.</Text>}
      <Btn
        title={blocked ? "Paga primero" : `Contratar · ${money(sel.price)}`}
        onPress={() => {
          if (blocked) { nav.push("paga-primero"); return; }
          app.setDraft({ techId: tech.id, serviceId: sel.id, service: sel.name, price: sel.price, home: sel.home });
          nav.push(sel.home ? "domicilio" : "local");
        }}
      />
    </Shell>
  );
}
