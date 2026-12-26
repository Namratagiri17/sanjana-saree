import { useState, useEffect, useCallback } from "react";
import API from "../api";

// Backend se data laata hai, aur chaho to har refreshMs par apne aap dobara laata hai
export default function useAdminFetch(url, params = {}, refreshMs = 0) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(params);

  useEffect(() => {
    let active = true;

    API.get(url, { params: JSON.parse(key) })
      .then(({ data }) => {
        if (active) {
          setData(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Data load nahi ho paya.");
        }
      });

    return () => {
      active = false;
    };
  }, [url, key, tick]);

  useEffect(() => {
    if (!refreshMs) return;
    const id = setInterval(() => setTick((t) => t + 1), refreshMs);
    return () => clearInterval(id);
  }, [refreshMs]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  return { data, error, loading: data === null && !error, refresh };
}