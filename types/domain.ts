export type SportType = "Badminton" | "Football" | "Basketball" | "Tennis" | "Pickleball" | "Volleyball";
export type SessionStatus = "open" | "full" | "closed" | "completed";
export type RegistrationStatus = "confirmed" | "waiting" | "cancelled";
export type PaymentStatus = "paid" | "unpaid";

export type VenueSnapshot = {
  name: string;
  address: string;
};
