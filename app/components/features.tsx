export default function Features() {
  return (
    <section className="py-20 px-10 text-center">
      <h2 className="text-3xl font-bold text-green-700 mb-10">
        Our Features
      </h2>

      <div className="grid md:grid-cols-2 gap-10 items-center">

        <img
          src="/images/Peppergarden.jpg"
          alt="Pepper Garden"
          className="rounded-xl shadow-lg"
        />

        <div className="text-left">
          <h3 className="text-xl font-semibold mb-3">Plant Monitoring</h3>
          <p className="text-gray-600 mb-4">
            Monitor the health and growth of your crops with real-time data
            and analytics.
          </p>

          <h3 className="text-xl font-semibold mb-3">Yield Prediction</h3>
          <p className="text-gray-600">
            Predict harvest yield and optimize your farming decisions using
            smart insights.
          </p>
        </div>

      </div>
    </section>
  );
}