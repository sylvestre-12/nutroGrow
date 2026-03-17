"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function PlantCharts({ data }: any) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-bold">Cost Savings Over Time</h2>
        <LineChart width={600} height={300} data={data.costSavings}>
          <CartesianGrid stroke="#ccc" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#4CAF50" />
        </LineChart>
      </div>

      <div>
        <h2 className="text-lg font-bold">Health Status Trend</h2>
        <LineChart width={600} height={300} data={data.healthStatus}>
          <CartesianGrid stroke="#ccc" />
          <XAxis dataKey="date" />
          <YAxis domain={[0,3]} ticks={[1,2,3]} />
          <Tooltip formatter={(val:any) => val === 3 ? 'Good' : val === 2 ? 'Average' : 'Poor'} />
          <Line type="monotone" dataKey="value" stroke="#FF9800" />
        </LineChart>
      </div>
    </div>
  );
}