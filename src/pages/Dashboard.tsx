import { useSelector } from "react-redux";
import { useBookings, useCancelBooking } from "@/hooks/useBookings";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RootState } from "@/store";
import { format, parseISO } from "date-fns";

const FALLBACK_IMAGE = "/images/stayEase.png";

const prettyDate = (value: string) => {
  try {
    return format(parseISO(value), "MMM d, yyyy");
  } catch {
    return value;
  }
};

export default function Dashboard() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const { data: bookings, isLoading, error } = useBookings(isAuthenticated);
  const cancelBooking = useCancelBooking();

  return (
    <div className="py-2 space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">My bookings</h2>
        <p className="text-sm text-gray-500">
          {user ? `Signed in as ${user.email}` : ""}
        </p>
      </div>

      {isLoading ? (
        <p>Loading your bookings...</p>
      ) : error ? (
        <p className="text-red-600">
          {error instanceof Error ? error.message : "Could not load your bookings"}
        </p>
      ) : bookings && bookings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {bookings.map((booking) => (
            <Card
              key={booking.id}
              className={`overflow-hidden relative py-0 ${
                booking.status === "canceled" ? "opacity-70" : ""
              }`}
            >
              <div className="absolute top-3 right-3 z-10">
                <Badge
                  className={`px-3 py-1 text-sm capitalize ${
                    booking.status === "canceled"
                      ? "bg-red-500 text-white"
                      : "bg-green-500 text-white"
                  }`}
                >
                  {booking.status}
                </Badge>
              </div>

              <img
                src={booking.room?.image || FALLBACK_IMAGE}
                alt={booking.room?.title ?? "Room"}
                className="w-full h-40 object-cover bg-gray-100"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <CardContent className="p-4 space-y-2">
                <h3 className="font-semibold text-lg">
                  {booking.room?.title ?? `Room #${booking.roomId}`}
                </h3>
                <p className="text-sm text-gray-500">
                  {booking.room?.hotelName ?? ""}
                </p>
                <p className="text-sm">
                  {prettyDate(booking.checkInDate)} →{" "}
                  {prettyDate(booking.checkOutDate)}
                </p>
                <p className="font-medium">${booking.totalPrice}</p>
              </CardContent>
              <CardFooter className="p-0">
                <Button
                  variant="destructive"
                  className="w-full rounded-none"
                  onClick={() => cancelBooking.mutate(booking.id)}
                  disabled={
                    cancelBooking.isPending || booking.status === "canceled"
                  }
                >
                  {booking.status === "canceled"
                    ? "Booking canceled"
                    : cancelBooking.isPending
                      ? "Cancelling..."
                      : "Cancel booking"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-gray-200 p-6 text-gray-600">
          You have no bookings yet. Pick a room from the home page to get
          started.
        </p>
      )}
    </div>
  );
}
