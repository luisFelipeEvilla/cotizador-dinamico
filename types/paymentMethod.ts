export interface PaymentMethod {
  id: string;
  name: string;
  type: "webpay" | "transfer" | "check";
  displayName: string;
  icon: string;
  isActive: boolean;
  requiresProof: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
