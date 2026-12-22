import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
        404
      </p>
      <h1 className="text-2xl font-semibold">This page does not exist</h1>
      <p className="max-w-sm text-sm text-gray-500">
        The link may be broken, or the room may have been removed from the
        catalogue.
      </p>
      <Button asChild className="bg-black text-white hover:bg-gray-800">
        <Link to="/">Back to all rooms</Link>
      </Button>
    </div>
  );
}
