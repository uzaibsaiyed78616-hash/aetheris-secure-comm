const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");
const API_URL = `${API_BASE}/api/auth`;

export const registerUser = async (userData) => {
  const payload = {
    username: userData.username,
    device_alias: userData.deviceAlias || userData.device_alias,
    password: userData.password,
    role: userData.role || "user",
  };

  console.log(
    "Sending registration request to:",
    `${API_URL}/register`,
    payload,
  );

  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("Registration error response:", data);
    throw new Error(data.detail || data.message || "Registration failed");
  }

  return data;
};

export const loginUser = async (credentials) => {
  console.log("Sending login request to:", `${API_URL}/login`, credentials);

  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("Login error response:", data);
    throw new Error(data.detail || data.message || "Login failed");
  }

  if (data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("mesh_jwt_token", data.token);
  }
  if (data.role) localStorage.setItem("mesh_role", data.role);
  if (data.alias) localStorage.setItem("mesh_alias", data.alias);
  if (data.username) localStorage.setItem("mesh_username", data.username);

  return data;
};
