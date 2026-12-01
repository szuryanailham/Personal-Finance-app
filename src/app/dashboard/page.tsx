import type { Metadata } from "next"
import { KokuResearchForm } from "@/components/guidance/koku-research-form"

export const metadata: Metadata = { title: "Form Riset Koku | Artoku" }

export default function DashboardPage() {
  return <KokuResearchForm />
}
