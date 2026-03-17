import React from "react";

interface CardProps {
  title: string;
  value: number | string;
}

export const Card: React.FC<CardProps> = ({ title, value }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md hover:shadow-xl transition">
      <h3 className="text-gray-500 dark:text-gray-300 text-sm uppercase tracking-wide">
        {title}
      </h3>
      <p className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
};