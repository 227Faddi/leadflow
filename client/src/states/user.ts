import { GUEST_USER_ID } from "@leadflow/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import handleError from "../api/handleError";
import { changePassword, deleteUser, editProfile, getUser } from "../api/user";
import type { User } from "../types";
import { useToken } from "./auth";

export const userKeys = {
  user: ["user"] as const,
};

export const useUser = () => {
  const queryClient = useQueryClient();
  const user = queryClient.getQueryData<User>(userKeys.user);
  const setUser = (newUser: User) => {
    queryClient.setQueryData(userKeys.user, newUser);
  };
  return { user, setUser };
};

// Subscribes to the cached user, so it updates once the user has loaded.
// staleTime: Infinity reuses the cached user instead of fetching it again.
export const useIsGuest = () => {
  const { data: isGuest = false } = useQuery({
    queryKey: userKeys.user,
    queryFn: getUser,
    staleTime: Infinity,
    select: (user: User) => user.id === GUEST_USER_ID,
  });
  return isGuest;
};

export const useGetUser = () => {
  const {
    data: user,
    isLoading,
    isError,
  } = useQuery<User>({
    queryFn: getUser,
    queryKey: userKeys.user,
  });
  return { user, isError, isLoading };
};

export const useDeleteUser = () => {
  const isGuest = useIsGuest();
  const { setToken } = useToken();
  const navigate = useNavigate();

  const { mutateAsync } = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      toast.success("Profile deleted successfully.");
      setToken(undefined);
      navigate("/");
    },
    onError: (err) => handleError(err, { isGuest }),
  });

  return mutateAsync;
};

export const useChangePassword = () => {
  const isGuest = useIsGuest();
  const navigate = useNavigate();

  const { mutateAsync } = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      toast.success("Password changed successfully.");
      navigate("/settings");
    },
    onError: (err) => handleError(err, { isGuest }),
  });

  return mutateAsync;
};

export const useEditProfile = () => {
  const isGuest = useIsGuest();
  const { setUser } = useUser();
  const navigate = useNavigate();

  const { mutateAsync } = useMutation({
    mutationFn: editProfile,
    onSuccess: (response) => {
      setUser(response);
      toast.success("Profile edited successfully.");
      navigate("/settings");
    },
    onError: (err) => handleError(err, { isGuest }),
  });

  return mutateAsync;
};
