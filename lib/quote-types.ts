export type AppState =
  | "selecting"
  | "viewing"
  | "grouping"
  | "configuringGroup"
  | "summary"
  | "selectingPayment"
  | "awaitingConfirmation"
  | "paid"
  | "payment";
