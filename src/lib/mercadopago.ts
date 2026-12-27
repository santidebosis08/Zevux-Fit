import { MercadoPagoConfig } from "mercadopago";

export const mpClient = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
});

export const PLANS = {
  free: { name: "Starter (0-5 alumnos)", price: 0, maxStudents: 5 },
  pro: { name: "Pro (6-50 alumnos)", price: 15000, maxStudents: 50 },
  elite: { name: "Elite (51-100 alumnos)", price: 30000, maxStudents: 100 },
} as const;
