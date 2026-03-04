// Zalo Official Account ID
export const ZALO_OA_ID = "2362858250055412927";

export function openZaloChat() {
  window.open(`https://zalo.me/${ZALO_OA_ID}`, "_blank");
}

export function sendZaloOrder(orderText: string) {
  const encoded = encodeURIComponent(orderText);
  window.open(`https://zalo.me/${ZALO_OA_ID}?text=${encoded}`, "_blank");
}
