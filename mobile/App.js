import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { Entrar, Registro } from "./src/screens/AuthScreens";
import { Domicilio, Local, NoAgendo, PagaPrimero, Precio } from "./src/screens/BookScreens";
import { Avisos, Calificar, Cancelar, CitaDetalle, Citas, Pago } from "./src/screens/CitaScreens";
import { Filtros, Inicio, Lista, Tecnico } from "./src/screens/HomeScreens";
import { Oficio, Perfil, Rechazada, ServiciosTecnico } from "./src/screens/ProfileScreens";
import { Carrito, Producto, Tienda } from "./src/screens/ShopScreens";
import { Agenda, Estado, Ganancias, PedidoNuevo, Pedidos, PerfilTecnico, Publicar, Refaccion } from "./src/screens/TechScreens";
import { StoreProvider, useApp } from "./src/store";
import { Navigator, useNav } from "./src/ui";

const SCREENS = {
  entrar: Entrar,
  registro: Registro,
  inicio: Inicio,
  filtros: Filtros,
  lista: Lista,
  tecnico: Tecnico,
  domicilio: Domicilio,
  local: Local,
  precio: Precio,
  "no-agendo": NoAgendo,
  "paga-primero": PagaPrimero,
  citas: Citas,
  cita: CitaDetalle,
  cancelar: Cancelar,
  pago: Pago,
  calificar: Calificar,
  avisos: Avisos,
  tienda: Tienda,
  producto: Producto,
  carrito: Carrito,
  perfil: Perfil,
  oficio: Oficio,
  servicios: ServiciosTecnico,
  rechazada: Rechazada,
  pedidos: Pedidos,
  pedido: PedidoNuevo,
  estado: Estado,
  publicar: Publicar,
  refaccion: Refaccion,
  agenda: Agenda,
  ganancias: Ganancias,
  "perfil-tecnico": PerfilTecnico,
};

function Router() {
  const nav = useNav();
  const app = useApp();
  const name = nav.screen.name;
  const guest = name === "entrar" || name === "registro";
  useEffect(() => {
    if (!app.me && !guest) nav.reset("entrar");
  }, [app.me, guest, name, nav]);
  const Screen = SCREENS[name] || Entrar;
  return (
    <>
      <StatusBar style="dark" />
      <Screen />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Navigator>
        <Router />
      </Navigator>
    </StoreProvider>
  );
}
