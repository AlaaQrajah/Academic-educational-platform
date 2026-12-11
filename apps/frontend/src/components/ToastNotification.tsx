/* eslint-disable react-refresh/only-export-components */
import {
  ToastContainer,
  toast,
  type ToastContainerProps,
  type ToastOptions,
} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const notify = {
  success: (message: string, options?: ToastOptions) =>
    toast.success(message, options),
  error: (message: string, options?: ToastOptions) =>
    toast.error(message, options),
  info: (message: string, options?: ToastOptions) =>
    toast.info(message, options),
  warning: (message: string, options?: ToastOptions) =>
    toast.warning(message, options),
};

export function ToastNotification({
  position = "top-right",
  autoClose = 3000,
  theme = "colored",
  ...props
}: ToastContainerProps) {
  return (
    <ToastContainer
      position={position}
      autoClose={autoClose}
      theme={theme}
      rtl
      newestOnTop
      closeOnClick
      pauseOnHover
      {...props}
    />
  );
}

export default ToastNotification;
