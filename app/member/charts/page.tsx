"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import { apiFetch } from "@/lib/api";

interface RecordData {
  id: number;
  createdAt: string;
  healthStatus: string;
  costSavings: number;
  plant: {
    name: string;
  };
}

export default function MemberChartsPage() {
  const [records, setRecords] = useState<RecordData[]>([]);
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const computeHealthScore = (status: string) => {
    if (!status) return 50;

    switch (status.toLowerCase()) {
      case "excellent":
        return 90;
      case "good":
        return 70;
      case "needs water":
      case "nutrient deficiency":
        return 50;
      case "disease risk":
      case "overwatered":
        return 30;
      default:
        return 50;
    }
  };

  const fetchData = async () => {
    try {
      const res: RecordData[] = await apiFetch("/api/historical-records");

      setRecords(res || []);

      const formatted = (res || []).map((r) => ({
        date: new Date(r.createdAt).toISOString().split("T")[0],
        cost: Number(r.costSavings || 0),
        health: computeHealthScore(r.healthStatus),
      }));

      setData(formatted);
    } catch (error) {
      console.error("Failed to fetch data", error);
    }
  };

  const predictYield = (score: number) => {
    if (score >= 80) return 100;
    if (score >= 70) return 85;
    if (score >= 60) return 70;
    if (score >= 50) return 55;
    return 40;
  };

  const yieldData = records.map((r) => ({
    name: r.plant?.name || "Plant",
    yield: predictYield(computeHealthScore(r.healthStatus)),
  }));

  return (
    <div className="p-10 space-y-10">

      <h1 className="text-3xl font-bold text-center">
        My Garden Analytics
      </h1>

      {/* Cost Savings Chart */}
      <div className="flex justify-center">
        <div>
          <h2 className="text-lg font-bold mb-2 text-center">
            Cost Savings Over Time
          </h2>
          <LineChart width={650} height={300} data={data}>
            <CartesianGrid stroke="#ccc" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="cost"
              stroke="#16a34a"
              strokeWidth={3}
            />
          </LineChart>
        </div>
      </div>

      {/* Health Score Chart */}
      <div className="flex justify-center">
        <div>
          <h2 className="text-lg font-bold mb-2 text-center">
            Plant Health Trend
          </h2>
          <LineChart width={650} height={300} data={data}>
            <CartesianGrid stroke="#ccc" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="health"
              stroke="#f59e0b"
              strokeWidth={3}
            />
          </LineChart>
        </div>
      </div>

      {/* Yield Prediction */}
      <div className="flex justify-center">
        <div>
          <h2 className="text-lg font-bold mb-2 text-center">
            Yield Prediction
          </h2>
          <BarChart width={650} height={300} data={yieldData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="yield" fill="#3b82f6" />
          </BarChart>
        </div>
      </div>

      {/* Historical Records Table */}
      <div className="overflow-x-auto mt-8">
        <h2 className="text-lg font-bold text-center mb-4">
          My Plant Records
        </h2>

        <table className="w-full border shadow">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2">Date</th>
              <th className="border px-4 py-2">Plant</th>
              <th className="border px-4 py-2">Health Status</th>
              <th className="border px-4 py-2">Health Score</th>
              <th className="border px-4 py-2">Cost Savings (RWF)</th>
            </tr>
          </thead>

          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="border px-4 py-2">
                  {new Date(r.createdAt).toLocaleDateString("en-GB")}
                </td>

                <td className="border px-4 py-2">
                  {r.plant?.name || "Unknown"}
                </td>

                <td className="border px-4 py-2">
                  {r.healthStatus}
                </td>

                <td className="border px-4 py-2">
                  {computeHealthScore(r.healthStatus)}
                </td>

                <td className="border px-4 py-2">
                  {(r.costSavings || 0).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}