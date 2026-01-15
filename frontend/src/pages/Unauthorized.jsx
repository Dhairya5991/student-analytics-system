import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-red-500">403</h1>
        <p className="mt-2">You don’t have permission to access this page.</p>
        <Link to="/" className="text-indigo-600 mt-4 inline-block">
          Go Home
        </Link>
      </div>
    </div>
  );
}
