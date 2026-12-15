export type Order = {
  id: string;
  customer: string;
  city: string;
  status: string;
  total: number;
};

const NAMES = ["Anong", "Boon", "Chai", "Dao", "Ekachai", "Fah", "Kanya"];
const CITIES = ["Chiang Mai", "Bangkok", "Phuket", "Khon Kaen"];
const STATUSES = ["Paid", "Pending", "Refunded"];

export const orders: Order[] = Array.from({ length: 57 }, (_, i) => ({
  id: `ORD-${String(i + 1).padStart(3, "0")}`,
  customer: NAMES[(i * 3) % NAMES.length],
  city: CITIES[i % CITIES.length],
  status: STATUSES[i % STATUSES.length],
  total: (i * 137) % 1000,
}));
