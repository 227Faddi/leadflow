import { axiosInstance, axiosRefresh } from "../api/axios";
import type { LoginInput } from "@leadflow/shared";
import type { Token } from "../types";

// Default axios instance to handle refresh interceptor
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getRefreshToken = async (): Promise<any> => {
  const response = await axiosRefresh.get("/auth/refresh", {
    withCredentials: true,
  });
  return response;
};

export const postSignup = async (
  formData: FormData
): Promise<{ accessToken: Token; message?: string }> => {
  const response = await axiosInstance.post("/auth/signup", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const postLogin = async (
  formData: LoginInput
): Promise<{ accessToken: Token; message?: string }> => {
  const response = await axiosInstance.post("/auth/login", formData);
  return response.data;
};

export const postGuestLogin = async (): Promise<{
  accessToken: Token;
  message?: string;
}> => {
  const response = await axiosInstance.post("/auth/guest");
  return response.data;
};

export const postLogout = async (): Promise<void> => {
  await axiosInstance.post("/auth/logout");
};
