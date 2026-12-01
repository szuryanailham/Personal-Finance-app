import { apiRequest } from "./client"

const REACH_PATH = "/api/users/me/reach"

export interface ReachAnswer {
  code: string
  otherText?: string
}

export interface ReachRequest {
  occupation: ReachAnswer
  moneyChallenge: ReachAnswer
  monthlyGoal: ReachAnswer
  openingBalances: {
    balance?: number | null
    savings?: number | null
  }
}

export async function fetchReachCompleted(signal?: AbortSignal): Promise<boolean> {
  const { data } = await apiRequest<{ completed: boolean }>(REACH_PATH, "memuat status survei", { signal })
  if (typeof data?.completed !== "boolean") throw new Error("Respons status survei tidak valid")
  return data.completed
}

export async function submitReach(request: ReachRequest): Promise<void> {
  const { data } = await apiRequest<{ completed: boolean }>(REACH_PATH, "menyimpan survei", {
    method: "PUT",
    body: request,
  })
  if (data?.completed !== true) throw new Error("Respons penyimpanan survei tidak valid")
}
