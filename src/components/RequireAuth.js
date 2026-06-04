import { useLocation, Outlet, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

function RequireAuth({ allowedRoles }) {
  const role = useSelector((state) => state.auth.role);

  const location = useLocation();

  return allowedRoles?.includes(role) ? (
    <Outlet />
  ) : (
    <Navigate to="/" state={{ from: location }} replace />
  );
}

export default RequireAuth;
