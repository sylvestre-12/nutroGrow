export default function Mission() {
  return (
    <section className="bg-green-50 py-20 px-10 flex flex-col md:flex-row items-center gap-10">

      <img
        src="/images/Maizegarden.webp"
        alt="Maize Garden"
        className="rounded-xl shadow-lg md:w-1/2"
      />

      <div>
        <h2 className="text-3xl font-bold text-green-700 mb-4">
          Our Mission
        </h2>

        <p className="text-gray-600">
          NutriGrow aims to help farmers improve crop productivity through
          intelligent monitoring, analytics, and smart farming technologies.
        </p>
      </div>

    </section>
  );
}