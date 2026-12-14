/**
 * Default product catalog shown to new clients until a client-specific
 * catalog is saved. Keep this shared by live and demo portal data so every
 * client sees the same baseline experience.
 */
export const defaultCleaningProducts = [
  { name: "Ecolab No Rinse Neutral Floor Concentrate Cleaner", use: "Routine cleaning of compatible hard floors. The neutral formula helps maintain the finish during regular service.", image: "ecolab-neutral-floor" },
  { name: "Ecolab Heavy-Duty Citrus Degreaser", use: "Targeted cleaning of heavier soil and grease on compatible surfaces, used only where the work requires it.", image: "ecolab-citrus-degreaser" },
  { name: "Simple Green Pro 3 Plus Antibacterial Cleaner and Disinfectant", use: "Cleaning and disinfection of compatible hard surfaces and high-touch points throughout the facility.", image: "simple-green-pro-3" },
  { name: "Simple Green Clean Building Glass Cleaner Concentrate", use: "Streak-free cleaning of glass, mirrors, and interior glass partitions.", image: "simple-green-glass" },
  { name: "Weiman Stainless Steel Cleaner and Polish Spray", use: "Cleaning and polishing compatible stainless-steel finishes while preserving a clean, professional appearance.", image: "weiman-stainless" },
] as const;

/** Demo-only team profiles for the test portal; replace with assigned staff before release. */
export const defaultCleaningTeam = [
  { id: "supervisor", name: "Site supervisor", role: "Experienced site supervisor", initials: "SS", summary: "Coordinates the visit, reviews the checklist, and remains your Polaris point of contact.", badges: ["Supervisor", "Photo pending"], supervisor: true },
  { id: "anna", name: "Anna", role: "Cleaning specialist", initials: "A", summary: "Assigned to routine cleaning, touchpoint care, and the visit checklist.", badges: ["Assigned professional", "Photo pending"] },
  { id: "maria", name: "Maria", role: "Cleaning specialist", initials: "M", summary: "Supports detailed cleaning of shared spaces and high-use areas.", badges: ["Assigned professional", "Photo pending"] },
  { id: "paul", name: "Paul", role: "Cleaning specialist", initials: "P", summary: "Supports floor care, restocking, and final quality checks.", badges: ["Assigned professional", "Photo pending"] },
] as const;
