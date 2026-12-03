import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const sessionExpiredEvent = "kompile:session-expired";

let refreshInFlight;
let sessionVersion = 0;

axiosInstance.interceptors.request.use((config) => {
  config.sessionVersion = sessionVersion;
  return config;
});

async function refreshSession() {
  const refresh = () => axiosInstance.post("/auth/refresh-token", {});
  // Browser tabs share the refresh cookie. Serialize rotations where Web Locks are available.
  if (globalThis.navigator?.locks) {
    await navigator.locks.request("kompile-refresh-session", refresh);
  } else {
    await refresh();
  }
  sessionVersion += 1;
}

axiosInstance.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  if (response?.status !== 401 || !config || config.retriedAfterRefresh) throw error;

  const path = (config.url ?? "").replace(/^\/+/, "");
  const authRequest = path.startsWith("auth/");
  if (authRequest && !["auth/current-user", "auth/logout", "auth/change-password"].includes(path)) {
    throw error;
  }

  config.retriedAfterRefresh = true;
  if (config.sessionVersion === sessionVersion) {
    refreshInFlight ??= refreshSession()
      .catch((refreshError) => {
        if (refreshError.response?.status === 401) {
          globalThis.window?.dispatchEvent(new Event(sessionExpiredEvent));
        }
        throw refreshError;
      })
      .finally(() => { refreshInFlight = undefined; });
    await refreshInFlight;
  }
  return axiosInstance(config);
});

export default axiosInstance;
