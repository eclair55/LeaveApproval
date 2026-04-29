import axios from "axios";

export const api = axios.create({
  baseURL: "https://localhost:7124/api",
});
export default api;
