import toast from "react-hot-toast";
import { AxiosError } from "axios";
import { LuInfo } from "react-icons/lu";

// The guest demo can't change everything, and the API answers those actions
// with 403: for the guest, they're shown as information, not as errors
const handleError = (
  err: unknown,
  { isGuest = false }: { isGuest?: boolean } = {}
): void => {
  if (err instanceof AxiosError) {
    const message =
      err.response?.data?.message || "An error occurred. Please try again.";
    if (isGuest && err.response?.status === 403) {
      toast(message, {
        icon: <LuInfo className="text-blue-500 shrink-0" size={20} />,
      });
      return;
    }
    toast.error(message);
  } else {
    toast.error("An error occurred. Please try again.");
  }
};

export default handleError;
