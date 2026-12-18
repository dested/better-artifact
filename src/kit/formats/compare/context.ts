// What a <Compare> tells the blocks inside it: its options and which one it recommends.
import { createContext, useContext } from "react";
import type { CompareOptionProps } from "./model";

export type CompareCtx = { options: CompareOptionProps[]; recommend: string };

export const CompareContext = createContext<CompareCtx>({ options: [], recommend: "" });

export const useCompare = (): CompareCtx => useContext(CompareContext);
