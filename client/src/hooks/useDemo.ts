import { useEffect, useState } from "react";
import api from "@services/api";

/** Asks the API whether it runs in demo mode (demo accounts, e-mails disabled). */
const useDemo = (): boolean => {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    api
      .get<{ demo: boolean }>("/health")
      .then((res) => setDemo(res.data.demo))
      .catch(() => setDemo(false));
  }, []);
  return demo;
};

export default useDemo;
