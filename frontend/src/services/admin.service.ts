import api from "./api";

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin" | "hospital";
  isBlocked: boolean;
  isVerified: boolean;
}

export interface UsersResponse {
  success: boolean;
  message: string;
  data: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserStats {
  total: number;
  blocked: number;
  active: number;
}

export interface BlockResponse {
  success: boolean;
  message: string;
}

export const getAdminUsers = async (
  page = 1,
  limit = 10,
  search = ""
): Promise<UsersResponse> => {
  const response = await api.get<UsersResponse>("/admin/users", {
    params: { page, limit, search },
  });
  return response.data;
};

export const getAdminStats = async (): Promise<UserStats> => {
  const response = await api.get<{ success: boolean; message: string; data: UserStats }>(
    "/admin/stats"
  );
  return response.data.data;
};

export const updateUserBlockStatus = async (
  userId: string,
  isBlocked: boolean
): Promise<BlockResponse> => {
  const response = await api.patch<BlockResponse>(
    `/admin/users/${userId}/block`,
    { isBlocked }
  );
  return response.data;
};