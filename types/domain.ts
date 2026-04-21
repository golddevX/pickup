export type SportType = "Badminton" | "Football" | "Basketball" | "Tennis" | "Pickleball" | "Volleyball";
export type SessionStatus = "open" | "full" | "closed" | "completed" | "cancelled";
export type RegistrationStatus = "confirmed" | "waiting" | "cancelled" | "attended" | "absent";
export type PaymentStatus = "paid" | "unpaid" | "waived";
export type PaymentMethod = "cash" | "bank_transfer" | "other";
export type UserRole = "admin" | "host" | "player" | "manager";
export type PricingRule = "split_evenly";
export type RoundingRule = "ceil_1000";

export type VenueSnapshot = {
  name: string;
  address: string;
};
