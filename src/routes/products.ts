import { createFileRoute } from "@tanstack/react-router";
import { productsResponse } from "@/lib/products-api";

// JSON product list for novalauncher. GET only; the request is never read.
export const Route = createFileRoute("/products")({
  server: {
    handlers: {
      GET: () => productsResponse(),
    },
  },
});
