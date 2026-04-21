import { Client, Delivery, Plate, User } from "./types";

const KEYS = {
  clients: "pp:clients",
  plates: "pp:plates",
  deliveries: "pp:deliveries",
  users: "pp:users",
  session: "pp:session",
  seeded: "pp:seeded:v1",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("pp:store-update", { detail: { key } }));
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export const store = {
  // Users
  getUsers: () => read<User[]>(KEYS.users, []),
  setUsers: (u: User[]) => write(KEYS.users, u),

  // Clients
  getClients: () => read<Client[]>(KEYS.clients, []),
  setClients: (c: Client[]) => write(KEYS.clients, c),

  // Plates
  getPlates: () => read<Plate[]>(KEYS.plates, []),
  setPlates: (p: Plate[]) => write(KEYS.plates, p),

  // Deliveries
  getDeliveries: () => read<Delivery[]>(KEYS.deliveries, []),
  setDeliveries: (d: Delivery[]) => write(KEYS.deliveries, d),

  // Session
  getSession: () => read<User | null>(KEYS.session, null),
  setSession: (u: User | null) => write(KEYS.session, u),

  KEYS,
};

function todayPlus(daysOffset: number) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

export function seedIfEmpty() {
  if (localStorage.getItem(KEYS.seeded)) return;

  const users: User[] = [
    { id: "u_admin", name: "Administrador", email: "admin@placa.com", role: "admin" },
    { id: "u_d1", name: "Carlos Silva", email: "carlos@placa.com", role: "driver" },
    { id: "u_d2", name: "Bruno Souza", email: "bruno@placa.com", role: "driver" },
    { id: "u_d3", name: "Marcos Lima", email: "marcos@placa.com", role: "driver" },
  ];

  const clients: Client[] = [
    {
      id: "c1", type: "PJ", name: "Mercado Bom Preço LTDA", document: "12.345.678/0001-90",
      address: "Av. Paulista, 1500", city: "São Paulo - SP", phone: "(11) 4002-8922",
      createdAt: new Date().toISOString(),
    },
    {
      id: "c2", type: "PJ", name: "Padaria Estrela", document: "98.765.432/0001-10",
      address: "Rua das Flores, 230", city: "São Paulo - SP", phone: "(11) 3322-1100",
      createdAt: new Date().toISOString(),
    },
    {
      id: "c3", type: "PF", name: "Maria Aparecida Santos", document: "123.456.789-00",
      address: "Rua Coronel Xavier, 88", city: "Campinas - SP", phone: "(19) 99888-7766",
      createdAt: new Date().toISOString(),
    },
    {
      id: "c4", type: "PJ", name: "Auto Posto Bandeirantes", document: "11.222.333/0001-44",
      address: "Rod. Anhanguera, km 32", city: "Jundiaí - SP",
      createdAt: new Date().toISOString(),
    },
  ];

  const plates: Plate[] = [
    { id: "p1", code: "PL-0001", description: "Placa fachada 2x1m", clientId: "c1", createdAt: "" },
    { id: "p2", code: "PL-0002", description: "Placa luminosa", clientId: "c1", createdAt: "" },
    { id: "p3", code: "PL-0003", description: "Placa indicativa", clientId: "c2", createdAt: "" },
    { id: "p4", code: "PL-0004", description: "Placa fachada", clientId: "c3", createdAt: "" },
    { id: "p5", code: "PL-0005", description: "Totem 3m", clientId: "c4", createdAt: "" },
    { id: "p6", code: "PL-0006", description: "Placa de preço", clientId: "c4", createdAt: "" },
    { id: "p7", code: "PL-0007", description: "Placa de preço B", clientId: "c4", createdAt: "" },
  ].map((p) => ({ ...p, createdAt: new Date().toISOString() }));

  const deliveries: Delivery[] = [
    { id: "d1", clientId: "c1", plateIds: ["p1", "p2"], date: todayPlus(0), driverIds: ["u_d1", "u_d2"], status: "pending", createdAt: new Date().toISOString() },
    { id: "d2", clientId: "c2", plateIds: ["p3"], date: todayPlus(0), driverIds: ["u_d1", "u_d3"], status: "pending", createdAt: new Date().toISOString() },
    { id: "d3", clientId: "c4", plateIds: ["p5", "p6", "p7"], date: todayPlus(1), driverIds: ["u_d2", "u_d3"], status: "pending", createdAt: new Date().toISOString() },
    {
      id: "d4", clientId: "c3", plateIds: ["p4"], date: todayPlus(-1), driverIds: ["u_d1", "u_d2"], status: "completed",
      proof: { receiverName: "João Santos", receiverDocument: "111.222.333-44", completedAt: new Date(Date.now() - 86400000).toISOString() },
      createdAt: new Date().toISOString(),
    },
    {
      id: "d5", clientId: "c1", plateIds: ["p1"], date: todayPlus(-2), driverIds: ["u_d2", "u_d3"], status: "completed",
      proof: { receiverName: "Pedro Lima", receiverDocument: "222.333.444-55", completedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
      createdAt: new Date().toISOString(),
    },
    {
      id: "d6", clientId: "c2", plateIds: ["p3"], date: todayPlus(-3), driverIds: ["u_d1", "u_d3"], status: "completed",
      proof: { receiverName: "Ana Costa", receiverDocument: "333.444.555-66", completedAt: new Date(Date.now() - 3 * 86400000).toISOString() },
      createdAt: new Date().toISOString(),
    },
    {
      id: "d7", clientId: "c4", plateIds: ["p5"], date: todayPlus(-7), driverIds: ["u_d1", "u_d2"], status: "completed",
      proof: { receiverName: "Roberto", receiverDocument: "444.555.666-77", completedAt: new Date(Date.now() - 7 * 86400000).toISOString() },
      createdAt: new Date().toISOString(),
    },
  ];

  store.setUsers(users);
  store.setClients(clients);
  store.setPlates(plates);
  store.setDeliveries(deliveries);
  localStorage.setItem(KEYS.seeded, "1");
}
