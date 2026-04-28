export type UserRole = "admin" | "driver";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export type ClientType = "PF" | "PJ";

export interface Client {
  id: string;
  type: ClientType;
  name: string;
  document?: string; // CPF or CNPJ (optional)
  address: string;
  city?: string;
  phone?: string;
  createdAt: string;
}

export interface Plate {
  id: string;
  plate: string;
  description: string;
  clientId: string;
  createdAt: string;
}

export type DeliveryStatus = "pending" | "in_progress" | "completed";

export interface DeliveryProof {
  receiverName: string;
  receiverDocument: string;
  photoDataUrl?: string;
  signatureDataUrl?: string;
  completedAt: string;
}

export interface Delivery {
  id: string;
  clientId: string;
  plateIds: string[];
  date: string; // YYYY-MM-DD
  driverIds: string[]; // sempre 2
  status: DeliveryStatus;
  proof?: DeliveryProof;
  createdAt: string;
}
