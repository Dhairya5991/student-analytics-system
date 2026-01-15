import { useEffect, useState } from "react";
import api from "../api/axios";
import Charts from "../components/Charts";

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get(`/api/users?page=${page}&limit=5`).then((res) => {
      setStudents(res.data);
    });
  }, [page]);

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>

      <Charts />

      <table className="w-full mt-6 border">
        <thead>
          <tr className="bg-gray-200 dark:bg-gray-700">
            <th>Name</th>
            <th>Score</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id} className="text-center">
              <td>{s.name}</td>
              <td>{s.score}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex gap-4 mt-4">
        <button onClick={() => setPage(page - 1)} disabled={page === 1}>
          Prev
        </button>
        <button className="btn btn-primary" onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}
