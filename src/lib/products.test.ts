import { describe, expect, it } from "vitest";
import { products } from "@/lib/products";

describe("NovaQuire product copy", () => {
  const novaquire = products.find((p) => p.slug === "novapdf");

  it("uses the NovaQuire name in the detail page copy", () => {
    expect(novaquire?.long).toContain("NovaQuire");
  });

  // The installed Windows app is still built as "NovaPDF" (its tauri.conf.json
  // productName), so only launch.windows.productName may keep the old name.
  it("leaves the old NovaPDF name out of every display field", () => {
    const display = { ...novaquire, launch: undefined };
    expect(JSON.stringify(display)).not.toContain("NovaPDF");
  });
});
