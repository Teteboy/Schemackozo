import { useCallback, useEffect, useState } from "react";
import api from "@/services/api";
import type { Questionnaire, RiskItem } from "./types";

type State<T> = { data: T | null; loading: boolean; error: boolean; reload: () => void };

function useGet<T>(path: string, pick: (d: any) => T): State<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setLoading(true);
    setError(false);
    api
      .get(path)
      .then((r) => live && setData(pick(r.data.data)))
      .catch(() => live && setError(true))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload };
}

export const useRisks = (sector?: string) => useGet<RiskItem[]>(`/risks${sector ? `?sector=${sector}` : ""}`, (d) => d.risks);
export const useQuestionnaire = () => useGet<Questionnaire>("/risks/questionnaire", (d) => d);
