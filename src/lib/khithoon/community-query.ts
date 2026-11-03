import { queryOptions } from "@tanstack/react-query";
import { getCommunity, getMacroPoll } from "./community.functions";
export const communityQuery = queryOptions({ queryKey: ["community"], queryFn: () => getCommunity(), staleTime: 30_000 });
export const macroQuery = queryOptions({ queryKey: ["macro-poll"], queryFn: () => getMacroPoll(), staleTime: 30_000 });