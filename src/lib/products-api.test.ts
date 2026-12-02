import { describe, expect, it } from "vitest";
import { productsResponse } from "@/lib/products-api";
import { productGroups, products } from "@/lib/products";
import { Route } from "@/routes/products";

describe("productsResponse", () => {
  it("responds 200", () => {
    expect(productsResponse().status).toBe(200);
  });

  it("sends JSON with nosniff and a short public cache", () => {
    const { headers } = productsResponse();
    expect(headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("cache-control")).toBe("public, max-age=300");
  });

  it("carries the schema version and the product groups", async () => {
    const body = await productsResponse().json();
    expect(body.schemaVersion).toBe(1);
    expect(body.groups).toEqual(productGroups);
  });

  it("lists every product in site order with its display fields", async () => {
    const body = await productsResponse().json();
    expect(body.products).toHaveLength(products.length);
    products.forEach((p, order) => {
      expect(body.products[order]).toMatchObject({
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
      });
    });
  });

  // NOV-047: the product formerly shown as NovaPDF is now NovaQuire. Its slug
  // stays "novapdf" so launcher catalogs and site URLs keyed by slug keep working.
  it("names the novapdf product NovaQuire", async () => {
    const body = await productsResponse().json();
    const entry = body.products.find((p: { slug: string }) => p.slug === "novapdf");
    expect(entry?.name).toBe("NovaQuire");
  });

  it("sends only the launcher fields, not page copy or download labels", async () => {
    const body = await productsResponse().json();
    for (const p of body.products) {
      expect(Object.keys(p).sort()).toEqual(
        [
          "badge",
          "blurb",
          "glyph",
          "group",
          "hue",
          "launch",
          "name",
          "order",
          "platforms",
          "release",
          "short",
          "slug",
        ].sort(),
      );
    }
  });

  it("gives every product a launch block, null when no ids are known", async () => {
    const body = await productsResponse().json();
    for (const p of body.products) {
      expect(p).toHaveProperty("launch");
      expect(typeof p.launch).toBe("object");
    }
  });

  // Ids from each app's own build config, as listed in the NOV-002 report.
  // Unknown ids stay out rather than being guessed.
  it("carries the known launch ids per product", async () => {
    const body = await productsResponse().json();
    const launchBySlug = Object.fromEntries(
      body.products.map((p: { slug: string; launch: unknown }) => [p.slug, p.launch]),
    );
    expect(launchBySlug).toEqual({
      novapad: {
        mac: { bundleId: "com.novapad.app" },
        windows: { appId: "com.novapad.app", productName: "NovaPad" },
      },
      lumia: {
        mac: { bundleId: "com.lumia.app" },
        windows: { appId: "com.lumia.app", productName: "Lumia" },
      },
      novafinder: { mac: { bundleId: "com.novafinder.app" } },
      novagitx: {
        mac: { bundleId: "com.novagitx.app" },
        windows: { appId: "com.novagitx.app", productName: "NovaGitX" },
      },
      novaclipboard: { mac: { bundleId: "io.haunc.NovaClipboard" } },
      // NovaKey for Windows is a portable exe with no app id: the launcher finds it
      // by its exe (process) name instead.
      novakey: {
        mac: { bundleId: "com.novakey.inputmethod" },
        windows: { productName: "NovaKey", exe: "NovaKey.exe" },
      },
      nmtr: {
        mac: { bundleId: "com.nmtr.app" },
        windows: { appId: "com.nmtr.app", productName: "nmtr" },
      },
      novaproxy: {
        mac: { bundleId: "dev.novaproxy.app" },
        windows: { appId: "dev.novaproxy.app", productName: "NovaProxy" },
      },
      novapdf: {
        mac: { bundleId: "io.novapdf.app" },
        windows: { appId: "io.novapdf.app", productName: "NovaPDF" },
      },
      novalauncher: null,
      cirrus: null,
    });
  });
});

describe("/products route", () => {
  it("answers GET with the products JSON", async () => {
    const handlers = Route.options.server?.handlers as
      | Record<string, () => Response | Promise<Response>>
      | undefined;
    const res = await handlers?.GET?.();
    expect(res?.status).toBe(200);
    expect(await res?.json()).toEqual(await productsResponse().json());
  });
});
