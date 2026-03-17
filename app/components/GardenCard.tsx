import Link from "next/link";

interface GardenCardProps {
  id: number;
  name: string;
  location?: string;
}

export const GardenCard: React.FC<GardenCardProps> = ({
  id,
  name,
  location
}) => {
  return (
    <Link href={`/gardens/${id}`}>
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow hover:shadow-xl transition cursor-pointer">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          {name}
        </h3>
        {location && (
          <p className="mt-2 text-gray-500 dark:text-gray-300">
            📍 {location}
          </p>
        )}
      </div>
    </Link>
  );
};