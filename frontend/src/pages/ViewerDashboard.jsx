import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ViewerDashboard() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    api.get("/api/users").then((res) => setStudents(res.data));
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold">Viewer Dashboard</h2>

      <ul className="mt-4">
        {students.map((s) => (
          <li key={s.id}>
            {s.name} — {s.score}
          </li>
        ))}
      </ul>
    </div>
  );
}
