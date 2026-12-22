import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { CalendarIcon, MapPin, Users } from "lucide-react";
import { useRoom } from "@/hooks/useRoom";
import { useCreateBooking } from "@/hooks/useBookings";
import { cn } from "@/lib/utils";
import { differenceInDays, format, isBefore, startOfDay } from "date-fns";
import type { DateRange } from "react-day-picker";
import { useSelector } from "react-redux";
import type { RootState } from "@/store";
import { toast } from "react-toastify";

const FALLBACK_IMAGE = "/images/stayEase.png";

export default function RoomDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: room, isLoading, error } = useRoom(id ?? "");
  const createBooking = useCreateBooking();

  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [calendarOpen, setCalendarOpen] = useState(false);

  if (isLoading) return <p className="p-6">Loading room...</p>;
  if (error)
    return (
      <p className="p-6 text-red-600">
        {error instanceof Error ? error.message : "Could not load this room"}
      </p>
    );
  if (!room) return <p className="p-6">Room not found</p>;

  const today = startOfDay(new Date());
  const nights =
    dateRange?.from && dateRange?.to
      ? Math.max(0, differenceInDays(dateRange.to, dateRange.from))
      : 0;
  const totalPrice = nights * room.pricePerNight;
  const hasDates = nights > 0;

  const handleSelect = (range: DateRange | undefined) => {
    setDateRange(range);
    // react-day-picker reports the first click as a one-night range, so only
    // close once the guest has actually picked a check-out date. Closing it
    // is what leaves the Book button reachable.
    if (range?.from && range?.to && differenceInDays(range.to, range.from) > 0) {
      setCalendarOpen(false);
    }
  };

  const handleBook = async () => {
    if (!user) {
      toast.info("Please sign in to book a room");
      navigate("/auth/signin");
      return;
    }

    if (!dateRange?.from || !dateRange?.to || nights < 1) {
      toast.error("Please pick a check-out date after your check-in");
      return;
    }

    try {
      await createBooking.mutateAsync({
        roomId: room.id,
        checkInDate: format(dateRange.from, "yyyy-MM-dd"),
        checkOutDate: format(dateRange.to, "yyyy-MM-dd"),
      });
      toast.success("Room booked successfully");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    }
  };

  const buttonLabel = !room.isAvailable
    ? "Room not available"
    : !user
      ? "Sign in to book"
      : createBooking.isPending
        ? "Booking..."
        : hasDates
          ? "Book now"
          : "Select your dates";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 py-2">
      <div className="lg:col-span-2">
        <img
          src={room.image || FALLBACK_IMAGE}
          alt={room.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="rounded-2xl w-full h-[320px] sm:h-[400px] object-cover bg-gray-100"
        />
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold">{room.title}</h2>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
              {room.type}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <MapPin size={14} /> Room {room.roomNumber} • {room.hotelName}
            </span>
            <span className="flex items-center gap-1">
              <Users size={14} /> Up to {room.capacity} guest
              {room.capacity > 1 ? "s" : ""}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-gray-700">
            {room.description}
          </p>

          <div className="font-medium text-lg">
            ${room.pricePerNight} <span className="text-sm text-gray-500">/ night</span>
          </div>

          <div className="pt-3">
            <h3 className="font-semibold mb-2">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {room.amenities.map((item) => (
                <span
                  key={item}
                  className="text-sm px-3 py-1 bg-muted rounded-full"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-muted/30 rounded-2xl p-6 flex flex-col gap-4 h-fit lg:sticky lg:top-24">
        <h3 className="text-lg font-semibold">Book this room</h3>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" htmlFor="date">
            Your stay
          </label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant="outline"
                className={cn(
                  "w-full h-auto min-h-9 justify-start gap-2 whitespace-normal py-2 text-left font-normal",
                  !dateRange?.from && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {dateRange?.from
                    ? nights > 0 && dateRange.to
                      ? `${format(dateRange.from, "MMM d, yyyy")} - ${format(
                          dateRange.to,
                          "MMM d, yyyy"
                        )}`
                      : `${format(dateRange.from, "MMM d, yyyy")} - pick check-out`
                    : "Select your dates"}
                </span>
              </Button>
            </PopoverTrigger>

            <PopoverContent
              align="start"
              sideOffset={8}
              className="w-auto p-0 bg-white"
            >
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={handleSelect}
                numberOfMonths={1}
                defaultMonth={dateRange?.from ?? today}
                disabled={(date) => {
                  if (isBefore(startOfDay(date), today)) return true;
                  if (dateRange?.from && isBefore(date, dateRange.from))
                    return true;
                  return false;
                }}
                className="rounded-md p-2"
              />
              <p className="border-t px-3 py-2 text-center text-xs text-muted-foreground">
                {dateRange?.from && nights === 0
                  ? "Now pick your check-out date"
                  : "Minimum stay is one night"}
              </p>
            </PopoverContent>
          </Popover>
        </div>

        {hasDates && (
          <div className="space-y-1 rounded-xl bg-white p-3 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>
                ${room.pricePerNight} x {nights} {nights === 1 ? "night" : "nights"}
              </span>
              <span>${totalPrice}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>${totalPrice}</span>
            </div>
          </div>
        )}

        <Button
          className="mt-2 w-full bg-black text-white hover:bg-gray-800"
          disabled={!room.isAvailable || !hasDates || createBooking.isPending}
          onClick={handleBook}
        >
          {buttonLabel}
        </Button>

        {!room.isAvailable && (
          <p className="text-center text-xs text-red-600">
            This room is currently unavailable for new bookings.
          </p>
        )}
      </div>
    </div>
  );
}
