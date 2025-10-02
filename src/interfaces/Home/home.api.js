import http from "@/shared/api/http";

export async function fetchStatus() {
  const { data } = await http.get("/status");
  return data;
}
