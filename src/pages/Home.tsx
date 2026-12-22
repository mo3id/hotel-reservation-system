import { useState } from "react";
import FilterCard from "@/components/Filter";
import { RoomCard } from "@/components/RoomCard";
import RoomsHeader from "@/components/RoomsHeader";
import Pagination from "@/components/PaginationControls";
import { useRooms } from "@/hooks/useRooms";

const LIMIT = 6;
const DEFAULT_RANGE: [number, number] = [0, 500];

const Home = () => {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("priceLow");
  const [roomType, setRoomType] = useState("All");
  const [priceRange, setPriceRange] = useState<[number, number]>(DEFAULT_RANGE);

  const { data, isLoading, isFetching, error } = useRooms({
    page,
    limit: LIMIT,
    type: roomType,
    min: priceRange[0],
    max: priceRange[1],
    sort: sortBy,
  });

  const rooms = data?.rooms ?? [];
  const totalCount = data?.totalCount ?? 0;
  const maxPrice = data?.priceBounds.max ?? DEFAULT_RANGE[1];
  const activeRange: [number, number] = [
    Math.min(priceRange[0], maxPrice),
    Math.min(priceRange[1], maxPrice),
  ];

  const handleFilterChange = (next: {
    roomType: string;
    priceRange: [number, number];
  }) => {
    setRoomType(next.roomType);
    setPriceRange(next.priceRange);
    setPage(1);
  };

  return (
    <div>
      <section className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 px-6 py-10 text-white">
        <p className="text-sm font-medium uppercase tracking-widest text-blue-100">
          StayEase
        </p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
          Find the perfect room for your stay
        </h1>
        <p className="mt-3 max-w-xl text-blue-100">
          Hand-picked rooms across our resorts, with live availability and
          instant booking.
        </p>
      </section>

      <div className="mt-8 flex flex-col md:flex-row gap-6">
        <div className="md:sticky md:top-24 md:self-start">
          <FilterCard
            types={data?.types ?? ["All"]}
            roomType={roomType}
            priceRange={activeRange}
            maxPrice={maxPrice}
            onFilterChange={handleFilterChange}
          />
        </div>

        <div className="w-full">
          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
              We could not load the rooms. Please refresh the page.
            </p>
          ) : isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: LIMIT }).map((_, index) => (
                <div
                  key={index}
                  className="h-[360px] animate-pulse rounded-2xl border border-gray-200 bg-gray-100"
                />
              ))}
            </div>
          ) : (
            <>
              <RoomsHeader
                totalRooms={totalCount}
                sortBy={sortBy}
                setSortBy={setSortBy}
              />

              {rooms.length === 0 ? (
                <p className="rounded-xl border border-gray-200 p-6 text-gray-600">
                  No rooms match these filters. Try widening the price range or
                  picking another room type.
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rooms.map((room) => (
                    <RoomCard key={room.id} {...room} />
                  ))}
                </div>
              )}

              <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
                <Pagination
                  currentPage={page}
                  totalCount={totalCount}
                  limit={LIMIT}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
