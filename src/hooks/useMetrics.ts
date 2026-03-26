"use client";

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
});

export function useOrgMetrics(day?: string) {
  const params = day ? `?day=${day}` : "";
  return useSWR(`/api/metrics/org${params}`, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });
}

export function useUserMetrics(day?: string) {
  const params = day ? `?day=${day}` : "";
  return useSWR(`/api/metrics/users${params}`, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });
}

export function useUserDetail(login: string, day?: string) {
  const params = new URLSearchParams({ login });
  if (day) params.set("day", day);
  return useSWR(`/api/metrics/users?${params.toString()}`, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });
}
