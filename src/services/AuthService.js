import api from "./api";

export async function register(payload) {

  const res = await api.post("/api/auth/register", payload);
  return res.data;
}

export async function login(credentials) {

const res = await api.post("/api/auth/login", credentials);
  return res.data;
}
