export type VepStatus = "prepared" | "generated_externally" | "payment_informed";

export function mapVepStatus(status: string): VepStatus {
  if (status === "generated" || status === "generated_externally") return "generated_externally";
  if (status === "paid" || status === "payment_informed") return "payment_informed";
  return "prepared";
}
