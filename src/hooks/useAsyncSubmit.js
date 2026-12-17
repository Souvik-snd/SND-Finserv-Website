import { useState } from "react";
export default function useAsyncSubmit(submit) {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const run = async (data) => {
    setStatus("loading");
    setMessage("");
    try {
      const result = await submit(data);
      setStatus("success");
      setMessage(result?.message || "Your request has been received.");
      return result;
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "Something went wrong. Please try again.");
      throw error;
    }
  };
  return {
    status,
    message,
    run,
    reset: () => {
      setStatus("idle");
      setMessage("");
    },
  };
}
