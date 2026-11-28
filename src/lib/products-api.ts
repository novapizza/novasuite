import { productGroups, products } from "@/lib/products";

export function productsResponse(): Response {
  const body = JSON.stringify({
    schemaVersion: 1,
    groups: productGroups,
    products: products.map((p, order) => ({
      order,
      slug: p.slug,
      name: p.name,
      group: p.group,
      badge: p.badge ?? null,
      blurb: p.blurb,
      short: p.short,
      platforms: p.platforms,
      glyph: p.glyph,
      hue: p.hue,
      release: p.release ?? null,
      launch: p.launch ?? null,
    })),
  });
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "x-content-type-options": "nosniff",
      "cache-control": "public, max-age=300",
    },
  });
}
