"use client";

import { useState, useCallback } from "react";

export function useDateRange() {
  const [mode, setMode] = useState<"28d" | "custom">("28d");
  const [day, setDay] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split("T")[0];
  });

  const queryDay = mode === "custom" ? day : undefined;

  const setCustomDay = useCallback((value: string) => {
    setMode("custom");
    setDay(value);
  }, []);

  const setRolling28d = useCallback(() => {
    setMode("28d");
  }, []);

  return { mode, day, queryDay, setCustomDay, setRolling28d, setMode, setDay };
}
