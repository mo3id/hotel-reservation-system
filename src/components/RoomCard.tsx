import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users } from "lucide-react";
import Link from "./link";
import type { Room } from "@/types/types";

const FALLBACK_IMAGE = "/images/stayEase.png";

export const RoomCard: React.FC<Room> = ({
  id,
  title,
  type,
  hotelName,
  pricePerNight,
  capacity,
  amenities,
  isAvailable,
  image,
  roomNumber,
}) => {
  const shownAmenities = amenities.slice(0, 3);
  const remaining = Math.max(0, amenities.length - shownAmenities.length);

  return (
    <Card className="w-full max-w-sm overflow-hidden shadow-sm border gap-3 border-gray-200 rounded-2xl py-0">
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img
          src={image || FALLBACK_IMAGE}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          alt={title}
          loading="lazy"
          className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 left-2 bg-white/90 text-sm px-2 py-1 rounded-md font-semibold">
          Room {roomNumber}
        </div>
        <Badge
          variant="secondary"
          className={`absolute top-2 right-2 ${
            isAvailable ? "bg-green-500 text-white" : "bg-red-500 text-white"
          }`}
        >
          {isAvailable ? "Available" : "Not available"}
        </Badge>
      </div>

      <CardContent className="p-4 space-y-3 flex-1">
        <div className="flex justify-between items-start gap-2">
          <div>
            <h3 className="font-semibold text-lg">{title}</h3>
            <p className="text-xs uppercase tracking-wide text-blue-600 font-medium">
              {type}
            </p>
          </div>
          <p className="text-gray-700 font-medium whitespace-nowrap">
            ${pricePerNight}
            <span className="text-sm text-gray-500">/night</span>
          </p>
        </div>

        <div className="flex items-center text-gray-500 text-sm gap-1">
          <MapPin size={14} />
          {hotelName}
        </div>

        <div className="flex items-center text-gray-500 text-sm gap-1">
          <Users size={14} /> Up to {capacity} guest{capacity > 1 ? "s" : ""}
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          {shownAmenities.map((amenity) => (
            <Badge
              key={amenity}
              variant="outline"
              className="text-gray-700 border-gray-300"
            >
              {amenity}
            </Badge>
          ))}
          {remaining > 0 && (
            <Badge variant="outline" className="border-gray-300 text-gray-500">
              +{remaining}
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4">
        <Button
          asChild={isAvailable}
          disabled={!isAvailable}
          className={`w-full ${
            isAvailable
              ? "bg-black text-white hover:bg-gray-800"
              : "bg-gray-400 text-white"
          }`}
        >
          {isAvailable ? (
            <Link to={`/rooms/${id}`}>View details</Link>
          ) : (
            <span>Not available</span>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};
