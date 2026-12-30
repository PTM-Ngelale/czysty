import { getPlans } from "@/lib/commerce";
import { BookingFrame } from "./BookingShell";

export default async function BookingLayout({ children }: { children: React.ReactNode }) {
  return <BookingFrame plans={await getPlans()}>{children}</BookingFrame>;
}
