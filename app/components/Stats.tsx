import { Card } from "./Card";

export default function Stats() {
  return (
    <section className="py-20 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-6">

        <h2 className="text-3xl font-bold text-center text-green-700 mb-12">
          NutriGrow Impact
        </h2>

        <div className="grid md:grid-cols-3 gap-8">

          <Card title="Gardens Monitored" value="120+" />
          <Card title="Plants Tracked" value="2,500+" />
          <Card title="Farmers Using NutriGrow" value="80+" />

        </div>

      </div>
    </section>
  );
}