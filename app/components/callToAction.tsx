export default function CallToAction() {
  return (
    <section className="py-20 px-10 text-center">

      <img
        src="/images/Avoca.jpg"
        alt="Avocado Garden"
        className="mx-auto rounded-xl shadow-lg mb-8 w-1/2"
      />

      <h2 className="text-3xl font-bold text-green-700 mb-4">
        Start Monitoring Your Garden Today
      </h2>

      <p className="text-gray-600 mb-6">
        Join NutriGrow and take your farming to the next level with smart
        analytics.
      </p>

      <button className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700">
        Get Started
      </button>

    </section>
  );
}