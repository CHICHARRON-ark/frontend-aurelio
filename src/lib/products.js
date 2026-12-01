const BY_ID = {
  foco: "/products/foco.svg",
  cinta: "/products/cinta.svg",
  "llave-paso": "/products/llave.svg",
  bateria: "/products/bateria.svg",
};

const BY_CATEGORY = {
  Electricidad: "/products/foco.svg",
  Plomería: "/products/llave.svg",
  Jardín: "/products/jardin.svg",
  Mecánica: "/products/bateria.svg",
};

export function productImage(product) {
  if (product?.image) return product.image;
  if (product?.id && BY_ID[product.id]) return BY_ID[product.id];
  return BY_CATEGORY[product?.category] || "/products/foco.svg";
}

export function imageForCategory(category) {
  return BY_CATEGORY[category] || "/products/foco.svg";
}
