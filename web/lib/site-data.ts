/* Dados do site. Preços em escudos cabo-verdianos (CVE).
   Valores demonstrativos, convertidos do desenho à paridade fixa 1 EUR = 110,265 CVE.
   A ABRUDI deve confirmar os preços reais antes de publicação. */

export type Category = {
  slug: string;
  label: string;
  image: string;
  icon: string;
};

export type Product = {
  id: string;
  name: string;
  meta: string;
  priceCve: number;
  image: string;
  imageAlt: string;
  width: number;
  height: number;
};

export const CATEGORIES: Category[] = [
  { slug: "argamassas", label: "Cimento e argamassas", image: "/img/cat-argamassas.jpg", icon: "house" },
  { slug: "blocos", label: "Tijolos e blocos", image: "/img/cat-blocos.jpg", icon: "bricks" },
  { slug: "tintas", label: "Tintas e vernizes", image: "/img/cat-tintas.jpg", icon: "roller" },
  { slug: "ferramentas", label: "Ferramentas", image: "/img/cat-ferramentas.jpg", icon: "wrench" },
  { slug: "canalizacao", label: "Canalização", image: "/img/cat-canalizacao.jpg", icon: "pipe" },
  { slug: "eletrico", label: "Material elétrico", image: "/img/cat-eletrico.jpg", icon: "plug" },
  { slug: "revestimentos", label: "Revestimentos e acabamentos", image: "/img/cat-revestimentos.jpg", icon: "tiles" },
];

export const PRODUCTS: Product[] = [
  { id: "cimento-holcim", name: "Cimento Holcim", meta: "50kg", priceCve: 651, image: "/img/prod-cimento.png", imageAlt: "Saco de cimento", width: 78, height: 105 },
  { id: "tinta-dulux", name: "Tinta Dulux", meta: "15L", priceCve: 5502, image: "/img/prod-tinta.png", imageAlt: "Balde de tinta", width: 88, height: 105 },
  { id: "bloco-11", name: "Bloco de 11", meta: "12x20x30cm", priceCve: 94, image: "/img/prod-bloco.png", imageAlt: "Bloco de construção", width: 102, height: 100 },
  { id: "berbequim-bosch", name: "Berbequim Bosch", meta: "750W", priceCve: 8810, image: "/img/prod-berbequim.png", imageAlt: "Berbequim", width: 113, height: 102 },
];

/** Formata um valor em escudos: "CVE 5 502" (espaço não separável). */
export function formatCve(value: number): string {
  return "CVE " + String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
