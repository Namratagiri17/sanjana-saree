import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AdminOnly({ children }) {
  const { user } = useAuth();

  if (!user || user.role !== "admin") {
    return (
      <div className="p-8 text-center">
        <p className="text-lg">Ye page sirf admin ke liye hai.</p>
        <Link to="/login" className="text-maroon underline">
          Login karo
        </Link>
      </div>
    );
  }

  return children;
}

export default AdminOnly;