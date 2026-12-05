import {CLIENT_PORTAL_ORIGIN} from "./client-origin";
export const brand = {
  name: "Polaris Pro Clean",
  tagline: "Polaris Pulse · Beta",
  phone: "847-383-7869",
  email: "sales@polarisproclean.com",
  website: "https://www.polarisproclean.com"
};

export const siteUrl = CLIENT_PORTAL_ORIGIN;

/** Demo mode: no Supabase configured → sample data and a demo login. */
export const demoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const DEMO_EMAIL = "demo@polaris.example";
export const DEMO_PASSWORD = "demo1234";
export const DEMO_COOKIE = "polaris_demo";
