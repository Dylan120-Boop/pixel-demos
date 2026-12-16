/* Datos editables de la página. El panel (admin.html) guarda una copia en este navegador
   y la página la usa en lugar de estos valores por defecto. */
window.TRICOLOR_DEFAULT = {
  cafes: [
    {
      id: "pacamara", color: "#2f5249", ink: "#f2ecdc", accent: "#d9b25f",
      nombre: "Pacamara",
      perfil_es: "Cálido, especiado y profundo", perfil_en: "Warm, spiced and deep",
      origen: "Caranavi, La Paz", altura: "1.550 m s.n.m.",
      proceso_es: "Natural", proceso_en: "Natural",
      tueste_es: "Medio", tueste_en: "Medium",
      aroma_es: "Uvas pasas, ciruela, jalea", aroma_en: "Raisins, plum, jam",
      sabor_es: "Frutos rojos como arándano, especiado a pimienta, caramelo tipo toffee",
      sabor_en: "Red fruits like cranberry, peppery spice, toffee-like caramel",
      acidez_es: "Media alta, cítrica a pomelo", acidez_en: "Medium-high, grapefruit citrus",
      cuerpo_es: "Sedoso, envolvente y prolongado", cuerpo_en: "Silky, round and lasting",
      final_es: "Prolongado y limpio, dulce de caramelo", final_en: "Long and clean, caramel sweetness",
      precio: "", foto: "img/pacamara-bolsa.jpg", visible: true
    },
    {
      id: "geisha", color: "#9e2430", ink: "#fbeee6", accent: "#f0b45a",
      nombre: "Geisha",
      perfil_es: "Frutal y floral", perfil_en: "Fruity and floral",
      origen: "Bolivia", altura: "",
      proceso_es: "", proceso_en: "", tueste_es: "", tueste_en: "",
      aroma_es: "Floral", aroma_en: "Floral",
      sabor_es: "Frutal, delicado y complejo", sabor_en: "Fruity, delicate and complex",
      acidez_es: "", acidez_en: "", cuerpo_es: "", cuerpo_en: "", final_es: "", final_en: "",
      precio: "", foto: "", visible: true
    },
    {
      id: "catuai", color: "#e2b32f", ink: "#2a1d0c", accent: "#7a4a12",
      nombre: "Catuai",
      perfil_es: "Naranja, miel y un toque dulce", perfil_en: "Orange, honey and a sweet touch",
      origen: "Bolivia", altura: "",
      proceso_es: "", proceso_en: "", tueste_es: "", tueste_en: "",
      aroma_es: "Naranja", aroma_en: "Orange",
      sabor_es: "Miel, cítrico y dulce", sabor_en: "Honey, citrus and sweet",
      acidez_es: "", acidez_en: "", cuerpo_es: "", cuerpo_en: "", final_es: "", final_en: "",
      precio: "", foto: "", visible: true
    },
    {
      id: "blend", color: "#16130f", ink: "#f2ecdc", accent: "#c9a050",
      nombre: "Blend",
      perfil_es: "El café de la casa, para cada día", perfil_en: "Our house coffee, for every day",
      origen: "Bolivia", altura: "",
      proceso_es: "", proceso_en: "", tueste_es: "", tueste_en: "",
      aroma_es: "", aroma_en: "", sabor_es: "Equilibrado", sabor_en: "Balanced",
      acidez_es: "", acidez_en: "", cuerpo_es: "", cuerpo_en: "", final_es: "", final_en: "",
      precio: "", foto: "", visible: true
    }
  ],
  eventos: [
    { fecha: "14 NOV", color: "#b3262e", titulo_es: "Conversatorio y degustación", titulo_en: "Talk & tasting", texto_es: "El café tiene una historia.", texto_en: "Coffee has a story." },
    { fecha: "21 NOV", color: "#e2b32f", titulo_es: "Taller de preparación", titulo_en: "Brewing workshop", texto_es: "No es solo preparar café.", texto_en: "It's not just making coffee." },
    { fecha: "28 NOV", color: "#2f7a4f", titulo_es: "Cata especializada", titulo_en: "Specialty cupping", texto_es: "Hay más en cada taza.", texto_en: "There's more in every cup." }
  ],
  whatsapp: "59175693993",
  instagram: "tricolor.coffee"
};

window.tricolorData = function () {
  try {
    var s = localStorage.getItem("tricolor-data");
    if (s) return JSON.parse(s);
  } catch (e) {}
  return JSON.parse(JSON.stringify(window.TRICOLOR_DEFAULT));
};
