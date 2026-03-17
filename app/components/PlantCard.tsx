interface PlantCardProps {
  id: number;
  name: string;
  type: string;
  growthStage?: string;
}

export const PlantCard: React.FC<PlantCardProps> = ({
  name,
  type,
  growthStage
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow hover:shadow-xl transition">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
        {name}
      </h3>
      <p className="text-gray-500 dark:text-gray-300">{type}</p>
      {growthStage && (
        <p className="mt-2 text-green-600 font-medium">
          Stage: {growthStage}
        </p>
      )}
    </div>
  );
};