import axios from 'axios';

const apiClient = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1',
  headers: { 'ngrok-skip-browser-warning': 'true' }, //TODO: Remove in production
  withCredentials: true, // ensures cookies are sent with each request
});

apiClient.interceptors.response.use(
  (response) => response, // Pass through successful responses
  (error) => {
    const backendMessage =
      error?.response?.data?.message ||
      error?.response?.data?.errors?.[0]?.message;

    const wrappedError = new Error(
      backendMessage || error.message || 'Something went wrong',
    );

    return Promise.reject(wrappedError);
  },
);

export default apiClient;
