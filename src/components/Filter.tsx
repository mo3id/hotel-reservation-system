import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

interface Filters {
  roomType: string;
  priceRange: [number, number];
}

interface FilterCardProps {
  types: string[];
  roomType: string;
  priceRange: [number, number];
  maxPrice: number;
  onFilterChange: (filters: Filters) => void;
}

const FilterCard = ({
  types,
  roomType,
  priceRange,
  maxPrice,
  onFilterChange,
}: FilterCardProps) => {
  const handleReset = () => {
    onFilterChange({ roomType: "All", priceRange: [0, maxPrice] });
  };

  return (
    <Card className="p-6 space-y-2 md:w-64">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Filters</h3>
        <Button variant="outline" size="sm" onClick={handleReset}>
          Reset
        </Button>
      </div>

      <div>
        <Label className="font-medium">Room Type</Label>
        <div className="flex flex-col gap-2 mt-2">
          {types.map((type) => (
            <label
              key={type}
              className="flex text-sm font-semibold cursor-pointer w-fit items-center gap-2"
            >
              <input
                type="radio"
                name="roomType"
                value={type}
                checked={roomType === type}
                onChange={() =>
                  onFilterChange({ roomType: type, priceRange })
                }
              />
              {type}
            </label>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <Label className="font-medium">
          Price Range: ${priceRange[0]} - ${priceRange[1]}
        </Label>
        <div className="mt-3">
          <Slider
            value={priceRange}
            onValueChange={(value) =>
              onFilterChange({
                roomType,
                priceRange: value as [number, number],
              })
            }
            min={0}
            max={maxPrice}
            step={5}
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default FilterCard;
