type FeedbackCardProps = {
  user: string;
  avatar?: string;
  message: string;
  rating: number;
};

export function FeedbackCard({ user, avatar, message, rating }: FeedbackCardProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
      <div className="flex items-center mb-4">
        <img
          src={avatar ?? "/uploads/userprofile.png"}
          alt={user}
          className="w-12 h-12 rounded-full mr-3"
        />
        <h3 className="font-semibold">{user}</h3>
      </div>
      <p className="mb-2 text-gray-700">{message}</p>
      <div className="text-yellow-500">
        {"★".repeat(rating)}{" "}
        {"☆".repeat(5 - rating)}
      </div>
    </div>
  );
}