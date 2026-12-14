/**
 * Default product catalog shown to new clients until a client-specific
 * catalog is saved. Keep this shared by live and demo portal data so every
 * client sees the same baseline experience.
 */
export const defaultCleaningProducts = [
  { name: "Ecolab No Rinse Neutral Floor Concentrate Cleaner", use: "Routine cleaning of compatible hard floors.", image: "ecolab-neutral-floor" },
  { name: "Ecolab Heavy-Duty Citrus Degreaser", use: "Targeted cleaning of heavier soil on compatible surfaces.", image: "ecolab-citrus-degreaser" },
  { name: "Simple Green Pro 3 Plus Antibacterial Cleaner and Disinfectant", use: "Cleaning and disinfection of compatible surfaces and touchpoints.", image: "simple-green-pro-3" },
  { name: "Simple Green Clean Building Glass Cleaner Concentrate", use: "Cleaning glass and mirrors.", image: "simple-green-glass" },
  { name: "Weiman Stainless Steel Cleaner and Polish Spray", use: "Cleaning and polishing compatible stainless-steel finishes.", image: "weiman-stainless" },
] as const;
