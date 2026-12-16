// Dynamic host detection taaki laptop aur phone dono par chal sake
const API_HOST = window.location.hostname;
const API_URL = `http://${API_HOST}:5000/api/auth`;

export const registerUser = async (userData) => {
  // Backend ke Pydantic model ke mutabik fields ko map kar rahe hain
  const payload = {
    username: userData.username,
    device_alias: userData.deviceAlias || userData.device_alias, // Dono handle ho jayenge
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

  // Backend se milne wale saare credentials aur tokens ko securely store kar lo
  if (data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("mesh_jwt_token", data.token);
  }
  if (data.role) localStorage.setItem("mesh_role", data.role);
  if (data.alias) localStorage.setItem("mesh_alias", data.alias);
  if (data.username) localStorage.setItem("mesh_username", data.username);

  return data;
};
