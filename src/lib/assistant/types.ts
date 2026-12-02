import type { Availability, Category, Fuel } from "@/lib/vehicle-options";

export type Slots = {
  priceMax: number | null;
  transmission: "" | "manual" | "automatic";
  category: "" | Category;
  fuel: "" | Fuel;
  yearMin: number | null;
  kmMax: number | null;
  query: string;
  color: string;
  sort: "" | "price_asc" | "year_desc" | "km_asc";
};

export type AssistantContext = {
  slots: Slots;
  turns: number;
  offset: number;
  shown: string[];
};

export type AssistantInput = { message: string; context: AssistantContext };

export type VehicleSuggestion = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  price: string;
  imageUrl: string | null;
  availability: Availability;
  href: string;
};

export type AssistantReply = {
  mode: "demo" | "provider";
  text: string;
  vehicles: VehicleSuggestion[];
  quickReplies: string[];
  listHref: string | null;
  handoffUrl: string | null;
  context: AssistantContext;
};

export interface AssistantEngine {
  readonly mode: "demo" | "provider";
  reply(input: AssistantInput): Promise<AssistantReply>;
}