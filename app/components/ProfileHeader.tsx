interface Props {
  name: string;
  avatarUrl?: string;
  role?: string;
}

export const ProfileHeader: React.FC<Props> = ({
  name,
  avatarUrl,
  role
}) => {
  return (
    <div className="flex items-center gap-6 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow">
      {avatarUrl && (
        <img
          src={avatarUrl}
          alt={name}
          className="w-16 h-16 rounded-full object-cover"
        />
      )}

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          {name}
        </h2>
        {role && (
          <p className="text-gray-500 dark:text-gray-300">{role}</p>
        )}
      </div>
    </div>
  );
};