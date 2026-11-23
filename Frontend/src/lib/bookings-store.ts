import { useEffect, useState } from "react";
import { bookingsSeed, type Booking } from "@/lib/mock-data";

const KEY = "icp_bookings";
const EVENT = "icp_bookings_changed";

export function readBookings(): Booking[] {
  if (typeof window === "undefined") return bookingsSeed;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return bookingsSeed;
    const extra = JSON.parse(raw) as Booking[];
    return [...extra, ...bookingsSeed];
  } catch {
    return bookingsSeed;
  }
}

function readExtra(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Booking[];
  } catch {
    return [];
  }
}

export function addBooking(b: Omit<Booking, "id" | "status">): Booking {
  const booking: Booking = { ...b, id: `ub_${Date.now()}`, status: "Pending" };
  const extra = readExtra();
  localStorage.setItem(KEY, JSON.stringify([booking, ...extra]));
  window.dispatchEvent(new Event(EVENT));
  return booking;
}

export function updateBookingStatus(id: string, status: Booking["status"]) {
  const extra = readExtra().map((b) => (b.id === id ? { ...b, status } : b));
  localStorage.setItem(KEY, JSON.stringify(extra));
  window.dispatchEvent(new Event(EVENT));
}

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>(bookingsSeed);

  useEffect(() => {
    const sync = () => setBookings(readBookings());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { bookings, setBookings };
}
