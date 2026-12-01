import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { useApp } from "../store";
import { Back, Btn, Chip, Shell, money, s, useNav } from "../ui";

const PHOTOS = {
  foco: require("../../assets/products/foco.jpg"),
  cinta: require("../../assets/products/cinta.jpg"),
  llave: require("../../assets/products/llave.jpg"),
  bateria: require("../../assets/products/bateria.jpg"),
  jardin: require("../../assets/products/jardin.jpg"),
};

function productPhoto(product) {
  const src = `${product?.image || ""} ${product?.id || ""} ${product?.category || ""}`;
  if (/cinta/i.test(src)) return PHOTOS.cinta;
  if (/llave|plomer/i.test(src)) return PHOTOS.llave;
  if (/bateria|mec[aá]n/i.test(src)) return PHOTOS.bateria;
  if (/jardin|jard[ií]n/i.test(src)) return PHOTOS.jardin;
  return PHOTOS.foco;
}

function ProductPhoto({ product, hero }) {
  return (
    <Image
      source={productPhoto(product)}
      style={hero ? { width: "100%", height: 220, borderRadius: 14, marginBottom: 12, backgroundColor: "#e7f2f0" } : { width: 76, height: 76, borderRadius: 12 }}
      resizeMode={hero ? "contain" : "cover"}
    />
  );
}

const CATS = ["Todo", "Electricidad", "Plomería", "Jardín", "Mecánica"];

export function Tienda() {
  const app = useApp();
  const nav = useNav();
  const [cat, setCat] = useState("Todo");
  const items = app.state.products.filter((p) => cat === "Todo" || p.category === cat);
  return (
    <Shell tab="tienda">
      <Text style={s.kicker}>Tienda ServiFix</Text>
      <Text style={s.h1}>Refacciones</Text>
      <View style={s.chips}>{CATS.map((c) => <Chip key={c} label={c} on={cat === c} onPress={() => setCat(c)} />)}</View>
      <View style={{ height: 10 }} />
      {items.map((p) => (
        <Pressable key={p.id} style={[s.card, s.product]} onPress={() => nav.push("producto", { id: p.id })}>
          <ProductPhoto product={p} />
          <View style={s.flex}>
            <View style={s.row}><Text style={s.cardTitle}>{p.name}</Text><Text style={s.price}>{money(p.price)}</Text></View>
            <Text style={s.small}>{p.stock} disponibles · {p.category}</Text>
            <Text style={s.small}>Recoge con {app.nameOf(p.techId)} · {p.place}</Text>
          </View>
        </Pressable>
      ))}
      {items.length === 0 && <Text style={s.note}>No hay refacciones en esta categoría.</Text>}
      <Text style={s.note}>Sin entrega a domicilio. Cada pedido se recoge con el técnico que publicó la pieza.</Text>
    </Shell>
  );
}

export function Producto() {
  const app = useApp();
  const nav = useNav();
  const product = app.state.products.find((p) => p.id === nav.screen.params?.id);
  const [qty, setQty] = useState(1);
  if (!product) return <Shell><Back label="Refacción" /><Text style={s.lead}>Ese producto ya no está en la tienda.</Text></Shell>;
  const stock = product.stock;
  return (
    <Shell>
      <Back label="Refacción" />
      <ProductPhoto product={product} hero />
      <Text style={s.kicker}>{product.category} · {app.nameOf(product.techId)}</Text>
      <Text style={s.h1}>{product.name}</Text>
      <Text style={s.lead}>{product.detail}</Text>
      <Text style={s.big}>{money(product.price)}</Text>
      <Text style={s.small}>{stock} piezas disponibles</Text>
      <View style={s.qty}>
        <Pressable onPress={() => setQty((n) => Math.max(1, n - 1))}><Text style={s.qtyBtn}>−</Text></Pressable>
        <Text style={s.cardTitle}>{qty}</Text>
        <Pressable onPress={() => setQty((n) => Math.min(stock, n + 1))}><Text style={s.qtyBtn}>+</Text></Pressable>
      </View>
      {qty >= stock && stock > 0 && <Text style={s.err}>No puedes pedir más de {stock}. El tope es el stock.</Text>}
      <Btn
        title={stock < 1 ? "Sin existencias" : "Agregar al carrito"}
        onPress={() => {
          if (stock < 1) return;
          app.setCart({ productId: product.id, qty, paid: false });
          nav.push("carrito");
        }}
      />
    </Shell>
  );
}

export function Carrito() {
  const app = useApp();
  const nav = useNav();
  const line = app.state.cart;
  const product = line ? app.state.products.find((p) => p.id === line.productId) : null;
  if (!line || !product) {
    return (
      <Shell>
        <Back label="Carrito" />
        <Text style={s.h1}>Tu carrito está vacío</Text>
        <Btn title="Ver refacciones" onPress={() => nav.reset("tienda")} />
      </Shell>
    );
  }
  const qty = Math.min(line.qty, product.stock || line.qty);
  const total = product.price * qty;
  const setQty = (next) => app.setCart({ ...line, qty: Math.max(1, Math.min(product.stock, next)) });
  return (
    <Shell>
      <Back label="Carrito" />
      <Text style={s.h1}>Recoges con {app.nameOf(product.techId)}</Text>
      <Text style={s.lead}>{product.place}{"\n"}San Luis Río Colorado · sin entrega a domicilio</Text>
      <View style={[s.card, s.product]}>
        <ProductPhoto product={product} />
        <View style={s.flex}>
          <View style={s.row}><Text style={s.cardTitle}>{product.name}</Text><Text style={s.cardTitle}>{money(total)}</Text></View>
          <View style={s.qty}>
            <Pressable onPress={() => setQty(qty - 1)}><Text style={s.qtyBtn}>−</Text></Pressable>
            <Text style={s.cardTitle}>{qty}</Text>
            <Pressable onPress={() => setQty(qty + 1)}><Text style={s.qtyBtn}>+</Text></Pressable>
          </View>
        </View>
      </View>
      <View style={s.total}>
        <Text style={s.kicker}>Total · comisión $0</Text>
        <Text style={s.big}>{money(total)}</Text>
      </View>
      <Btn title={`Pagar ${money(total)} con tarjeta`} onPress={() => nav.push("pago")} />
      <Btn title="Vaciar carrito" kind="ghost" onPress={() => app.setCart(null)} />
    </Shell>
  );
}
