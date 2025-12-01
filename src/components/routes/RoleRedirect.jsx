// import { useKeycloak } from "@react-keycloak/web";
// import { Navigate } from "react-router-dom";

// export default function RoleRedirect() {
//   const { keycloak } = useKeycloak();

//   const roles = keycloak.tokenParsed?.realm_access?.roles || [];
//   console.log("User Roles → ", roles);

//   // Check roles in priority order
//   if (roles.includes("Admin")) return <Navigate to="/admin" replace />;
//   if (roles.includes("Manager")) return <Navigate to="/reviewer" replace />;
//   if (roles.includes("User")) return <Navigate to="/uploader" replace />;

//   // Fallback if no role matches
//   return <Navigate to="/login" replace />;
// }