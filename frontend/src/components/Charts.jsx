import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Charts() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/users?limit=10")
      .then((res) => {
        // Transform API data → chart format
        const formatted = res.data.map((s) => ({
          subject: s.name,
          score: s.score,
        }));
        setData(formatted);
      })
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-[300px] flex items-center justify-center text-gray-500">
        Loading analytics…
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="h-[300px] flex items-center justify-center text-gray-500">
        No analytics data available
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Student Performance</h3>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
          <XAxis dataKey="subject" stroke="#888" />
          <YAxis stroke="#888" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#111827",
              border: "none",
              color: "#fff",
            }}
          />
          <Bar
            dataKey="score"
            radius={[6, 6, 0, 0]}
            fill="#6366f1"
            isAnimationActive
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
