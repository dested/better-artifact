import { createContext, useContext, type ReactNode } from "react";
import type { Brand } from "../brand";

const BrandContext = createContext<Brand | null>(null);

export function ArtRoot({ brand, children }: { brand: Brand; children: ReactNode }) {
  return <BrandContext.Provider value={brand}>{children}</BrandContext.Provider>;
}

export function useBrand(): Brand {
  const b = useContext(BrandContext);
  if (!b) throw new Error("better-artifact: a page must be rendered by `better-artifact build`, which supplies the brand");
  return b;
}
