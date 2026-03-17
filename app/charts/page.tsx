"use client";

import { useEffect, useState, useRef } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ComposedChart,
  Area,
} from "recharts";
import { apiFetch } from "@/lib/api";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface RecordData {
  id: number;
  createdAt: string;
  healthStatus: string;
  costSavings: number;
  plant: {
    name: string;
  };
}

export default function ChartsPage() {
  const [records, setRecords] = useState<RecordData[]>([]);
  const [data, setData] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    fetchData();
  }, []);

  // ----------------- Compute Professional Health Score -----------------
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

  // ----------------- Fetch and Format Data -----------------
  const fetchData = async () => {
    try {
      const res: RecordData[] = await apiFetch("/api/historical-records");

      setRecords(res || []);

      const formatted = (res || []).map((r) => ({
        date: new Date(r.createdAt).toISOString().split("T")[0],
        cost: Number(r.costSavings || 0),
        health: Number(computeHealthScore(r.healthStatus)),
      }));

      setData(formatted);
    } catch (error) {
      console.error("Failed to fetch historical records", error);
    }
  };

  if (!mounted) return null;

  // ----------------- Garden Summary -----------------
  const totalPlants = records.length;

  const healthyPlants = records.filter(
    (r) => computeHealthScore(r.healthStatus) >= 70
  ).length;

  const plantsNeedingCare = records.filter(
    (r) =>
      computeHealthScore(r.healthStatus) >= 50 &&
      computeHealthScore(r.healthStatus) < 70
  ).length;

  const plantsAtRisk = records.filter(
    (r) => computeHealthScore(r.healthStatus) < 50
  ).length;

  const averageHealthScore =
    records.reduce(
      (sum, r) => sum + computeHealthScore(r.healthStatus),
      0
    ) / (totalPlants || 1);

  // ----------------- Admin Analytics -----------------
  const chartData = records.map((r) => ({
    name: r.plant?.name || "Unknown",
    healthScore: computeHealthScore(r.healthStatus),
    cost: Number(r.costSavings || 0),
  }));

  const totalGardens = chartData.length;

  const healthyGardens = chartData.filter(
    (g: any) => g.healthScore >= 70
  ).length;

  const averageHealth =
    chartData.reduce((sum: number, g: any) => sum + g.healthScore, 0) /
    (chartData.length || 1);

  // ----------------- Yield Prediction -----------------
  const predictYield = (score: number) => {
    if (score >= 80) return 100;
    if (score >= 70) return 85;
    if (score >= 60) return 70;
    if (score >= 50) return 55;
    return 40;
  };

  const yieldPredictionData = chartData.map((g: any) => ({
    name: g.name,
    predictedYield: predictYield(g.healthScore),
  }));

  // ----------------- Health Distribution -----------------
  const healthDistribution = [
    { name: "Healthy", value: healthyPlants },
    { name: "Needs Care", value: plantsNeedingCare },
    { name: "At Risk", value: plantsAtRisk },
  ];
  const COLORS = ["#16a34a", "#facc15", "#ef4444"];

  // ----------------- Garden Risk Detection -----------------
  const riskData = chartData.map((g: any) => ({
    name: g.name,
    riskLevel: 100 - g.healthScore,
  }));

  // ----------------- AI Recommendation Effectiveness (NEW) -----------------
  const recommendationEffectivenessData = chartData.map((g: any) => ({
    name: g.name,
    effective: g.healthScore >= 70 ? 1 : 0,
  }));

  // ----------------- Monthly Production Prediction (NEW) -----------------
  const monthlyPredictionData = Array.from({ length: 6 }).map((_, i) => ({
    month: `Month ${i + 1}`,
    predictedYield:
      yieldPredictionData.reduce((sum, y) => sum + y.predictedYield, 0) /
      (yieldPredictionData.length || 1),
  }));

  // ----------------- Supervisor Analytics (NEW: Health vs Cost) -----------------
  const supervisorData = chartData.map((g: any) => ({
    name: g.name,
    healthScore: g.healthScore,
    costSavings: g.cost,
  }));

  // ----------------- Export PDF -----------------
  const exportPDF = async () => {
    if (!pageRef.current) return;

    const element = pageRef.current;

    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      ignoreElements: (el) => {
        const style = window.getComputedStyle(el);
        return (
          style.color.includes("lab") ||
          style.backgroundColor.includes("lab")
        );
      },
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = 210;
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    pdf.save("NutriGrow_Analytics.pdf");
  };

  return (
    <div className="p-10 space-y-10" ref={pageRef}>
      <h1 className="text-3xl font-bold text-center">Garden Analytics</h1>

      {/* --------- Garden Summary --------- */}
      <div className="grid grid-cols-5 gap-4 text-center">
        <div className="p-4 bg-green-100 rounded">
          <p className="font-bold text-lg">Total Plants</p>
          <p>{totalPlants}</p>
        </div>
        <div className="p-4 bg-green-200 rounded">
          <p className="font-bold text-lg">Healthy</p>
          <p>{healthyPlants}</p>
        </div>
        <div className="p-4 bg-yellow-200 rounded">
          <p className="font-bold text-lg">Needs Care</p>
          <p>{plantsNeedingCare}</p>
        </div>
        <div className="p-4 bg-red-200 rounded">
          <p className="font-bold text-lg">At Risk</p>
          <p>{plantsAtRisk}</p>
        </div>
        <div className="p-4 bg-blue-200 rounded">
          <p className="font-bold text-lg">Average Health Score</p>
          <p>{averageHealthScore.toFixed(1)}</p>
        </div>
      </div>

      {/* --------- Admin Analytics --------- */}
      <h2 className="text-lg font-bold mt-10 mb-4">
        Admin Analytics
      </h2>
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-sm text-gray-500">Total Gardens</h3>
          <p className="text-2xl font-bold">{totalGardens}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-sm text-gray-500">Healthy Gardens</h3>
          <p className="text-2xl font-bold text-green-600">{healthyGardens}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-sm text-gray-500">Average Health Score</h3>
          <p className="text-2xl font-bold">{averageHealth.toFixed(1)}</p>
        </div>
      </div>

      {/* --------- Charts --------- */}
      <div className="flex flex-col items-center space-y-8 mt-6">

        {/* Cost Chart */}
        <div className="text-center">
          <h2 className="text-lg font-bold mb-2">Cost Savings Over Time</h2>
          <LineChart width={700} height={300} data={data}>
            <CartesianGrid stroke="#ccc" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="cost" stroke="#4CAF50" />
          </LineChart>
        </div>

        {/* Health Trend */}
        <div className="text-center">
          <h2 className="text-lg font-bold mb-2">Health Score Trend</h2>
          <LineChart width={700} height={300} data={data}>
            <CartesianGrid stroke="#ccc" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} ticks={[30, 50, 70, 90]} />
            <Tooltip
              formatter={(val: any) => {
                const score = Number(val);
                if (score >= 70) return "Good / Healthy";
                if (score >= 50) return "Average / Needs Care";
                return "Poor / At Risk";
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="health" stroke="#FF9800" />
          </LineChart>
        </div>

        {/* Yield Prediction */}
        <div className="text-center">
          <h2 className="text-lg font-bold mt-10 mb-4">Yield Prediction Chart</h2>
          <LineChart width={600} height={300} data={yieldPredictionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="predictedYield"
              stroke="#16a34a"
              strokeWidth={3}
              name="Predicted Yield %"
            />
          </LineChart>
        </div>

        {/* Health Distribution */}
        <div className="text-center">
          <h2 className="text-lg font-bold mt-10">Plant Health Distribution</h2>
          <PieChart width={400} height={300}>
            <Pie
              data={healthDistribution}
              cx="50%"
              cy="50%"
              outerRadius={100}
              dataKey="value"
              label
            >
              {healthDistribution.map((entry, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>

        {/* Garden Risk Chart */}
        <div className="text-center">
          <h2 className="text-lg font-bold mt-10">Garden Risk Detection</h2>
          <BarChart width={600} height={300} data={riskData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="riskLevel" fill="#ef4444" />
          </BarChart>
        </div>

        {/* AI Recommendation Effectiveness */}
        <div className="text-center">
          <h2 className="text-lg font-bold mt-10">AI Recommendation Effectiveness</h2>
          <BarChart width={600} height={300} data={recommendationEffectivenessData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis ticks={[0, 1]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="effective" fill="#2563eb" name="Effective Care" />
          </BarChart>
        </div>

        {/* Monthly Production Prediction */}
        <div className="text-center">
          <h2 className="text-lg font-bold mt-10">Monthly Production Prediction</h2>
          <LineChart width={600} height={300} data={monthlyPredictionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="predictedYield" stroke="#10b981" />
          </LineChart>
        </div>

        {/* Supervisor Analytics */}
        <div className="text-center">
          <h2 className="text-lg font-bold mt-10">Supervisor Analytics (Health vs Cost)</h2>
          <ComposedChart width={700} height={300} data={supervisorData}>
            <CartesianGrid stroke="#ccc" />
            <XAxis dataKey="name" />
            <YAxis yAxisId="left" orientation="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Area yAxisId="left" type="monotone" dataKey="healthScore" stroke="#f59e0b" fill="#fef3c7" name="Health Score" />
            <Bar yAxisId="right" dataKey="costSavings" fill="#3b82f6" name="Cost Savings" />
          </ComposedChart>
        </div>
      </div>

      {/* --------- Historical Records Table --------- */}
      <div className="overflow-x-auto max-h-[650px] mt-6">
        <h2 className="text-lg font-bold mb-2 text-center">Historical Records Table</h2>
        <table className="w-full border shadow">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2">Date</th>
              <th className="border px-4 py-2">Plant Name</th>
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
                <td className="border px-4 py-2">{r.plant?.name || "Unknown"}</td>
                <td className="border px-4 py-2">{r.healthStatus}</td>
                <td className="border px-4 py-2">{computeHealthScore(r.healthStatus)}</td>
                <td className="border px-4 py-2">{(r.costSavings || 0).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --------- PDF Export --------- */}
      <div className="text-center">
        <button
          onClick={exportPDF}
          className="bg-blue-600 text-white px-4 py-2 rounded mt-4 hover:bg-blue-700 transition"
        >
          Export as PDF
        </button>
      </div>
    </div>
  );
}