export const USERS = [
  { id: "ana", name: "Ana García", email: "ana.garcia@gmail.com", phone: "653 120 4488", password: "servifix", role: "cliente" },
  { id: "carlos", name: "Carlos Méndez", email: "carlos.mendez@gmail.com", phone: "653 330 1944", password: "servifix", role: "tecnico" },
];

export const PRODUCTS = [
  { id: "foco", name: "Foco LED 9W", category: "Electricidad", price: 45, stock: 22, techId: "carlos", tech: "Carlos Méndez", place: "Obregón 410", art: "foco", detail: "Luz blanca, para socket común. Se recoge en Av. Obregón 410, Col. Centro." },
  { id: "cinta", name: "Cinta de teflón", category: "Plomería", price: 18, stock: 40, techId: "luis", tech: "Luis Herrera", place: "Calle 3.ª 90", art: "cinta", detail: "Se recoge con Luis Herrera." },
  { id: "llave-paso", name: "Llave de paso 1/2", category: "Plomería", price: 89, stock: 12, techId: "luis", tech: "Luis Herrera", place: "Calle 3.ª 90", art: "llave", detail: "Se recoge con Luis Herrera." },
  { id: "bateria", name: "Batería 12V", category: "Mecánica", price: 1890, stock: 3, techId: "diego", tech: "Diego Ramos", place: "Sonora 15", art: "bateria", detail: "Se recoge con Diego Ramos." },
];

export const ORDERS = [
  { id: "o-corto", clientId: "ana", techId: "carlos", service: "Revisión de corto", when: "Dom 15 · 10:00", status: "en camino", price: 450 },
  { id: "o-pastilla", clientId: "ana", techId: "carlos", service: "Cambio de pastilla", when: "Lun 16 · 11:00", status: "aceptado", price: 280 },
  { id: "o-sofia", clientId: "sofia", techId: "carlos", service: "Revisión de corto", when: "Lun 16 · 18:00", status: "por aceptar", price: 450 },
];

export const CATEGORIES = ["Todo", "Electricidad", "Plomería", "Jardín", "Mecánica"];

export function artForCategory(category) {
  if (category === "Plomería") return "llave";
  if (category === "Mecánica") return "bateria";
  if (category === "Jardín") return "jardin";
  return "foco";
}
