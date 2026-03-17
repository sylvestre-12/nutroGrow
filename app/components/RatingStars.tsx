interface RatingStarsProps {
  value: number;
}

export const RatingStars: React.FC<RatingStarsProps> = ({ value }) => {
  const stars = Array.from({ length: 5 }, (_, i) =>
    i < value ? "★" : "☆"
  );

  return (
    <div className="text-yellow-500 text-lg">
      {stars.join(" ")}
    </div>
  );
};