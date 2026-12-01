const BY_ID = {
  foco: "/products/foco.jpg",
  cinta: "/products/cinta.jpg",
  "llave-paso": "/products/llave.jpg",
  bateria: "/products/bateria.jpg",
};

const BY_CATEGORY = {
  Electricidad: "/products/foco.jpg",
  Plomería: "/products/llave.jpg",
  Jardín: "/products/jardin.jpg",
  Mecánica: "/products/bateria.jpg",
};

export function productImage(product) {
  if (product?.image) return String(product.image).replace(/\.svg$/, ".jpg");
  if (product?.id && BY_ID[product.id]) return BY_ID[product.id];
  return BY_CATEGORY[product?.category] || "/products/foco.jpg";
}

export function imageForCategory(category) {
  return BY_CATEGORY[category] || "/products/foco.jpg";
}
