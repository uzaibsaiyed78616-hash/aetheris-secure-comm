// Frontend JWT utility that reads token provided by FastAPI Backend

export const verifyJwtToken = () => {
  // Backend se jo token login ke waqt save hua tha, use uthao
  const token =
    localStorage.getItem("token") || localStorage.getItem("mesh_jwt_token");
  if (!token) return false;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;

    // Base64 decode payload safely (handling UTF-8)
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );

    const payload = JSON.parse(jsonPayload);

    // Check expiration if present
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      localStorage.removeItem("token");
      localStorage.removeItem("mesh_jwt_token");
      localStorage.removeItem("mesh_role");
      localStorage.removeItem("mesh_alias");
      localStorage.removeItem("mesh_username");
      return false;
    }

    // Sync role to localStorage securely
    if (payload.role) {
      localStorage.setItem("mesh_role", payload.role);
    }

    return payload;
  } catch (e) {
    return false;
  }
};

export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("mesh_jwt_token");
  localStorage.removeItem("mesh_role");
  localStorage.removeItem("mesh_alias");
  localStorage.removeItem("mesh_username");
};
