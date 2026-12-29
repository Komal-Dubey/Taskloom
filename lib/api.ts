import axios from "axios";

export const api = axios.create({ baseURL: "/api" });

export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message as string;
  }
  return "Something went wrong. Please try again.";
}
