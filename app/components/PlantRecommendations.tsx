interface Props {
  advice: string;
  confidence?: number;
}

export default function PlantRecommendation({ advice, confidence }: Props) {
  return (
    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 p-6 rounded-2xl">
      <p className="text-gray-800 dark:text-gray-200">{advice}</p>

      {confidence !== undefined && (
        <p className="mt-3 text-sm text-green-600">
          AI Confidence: {confidence}%
        </p>
      )}
    </div>
  );
}