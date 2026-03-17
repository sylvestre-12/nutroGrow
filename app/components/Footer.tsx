export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h2 className="text-2xl font-bold text-green-400">NutriGrow</h2>

        <p className="mt-4 text-gray-400">
          AI-Powered Smart Agriculture System — Rwanda 🇷🇼
        </p>

        <p className="mt-6 text-sm text-gray-500">
          © {new Date().getFullYear()} NutriGrow. All rights reserved.
        </p>
      </div>
    </footer>
  );
}