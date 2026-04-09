const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

export async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed: ${response.status}`;
    try {
      const errorBody = await response.json();
      if (typeof errorBody === "string") {
        message = errorBody;
      } else if (errorBody.detail) {
        message = errorBody.detail;
      } else if (errorBody.non_field_errors?.[0]) {
        message = errorBody.non_field_errors[0];
      } else {
        const firstValue = Object.values(errorBody)[0];
        if (Array.isArray(firstValue) && firstValue[0]) {
          message = firstValue[0];
        }
      }
    } catch {
      // keep fallback message
    }

    throw new Error(message);
  }

  return response.json();
}

export { API_BASE_URL };
