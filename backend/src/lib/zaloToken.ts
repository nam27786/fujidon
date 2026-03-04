import { env } from "../env";

/**
 * In-memory token cache.
 * Zalo access token có hạn ~1 giờ, refresh token ~3 tháng.
 * Mỗi lần refresh sẽ trả về refresh_token mới — ta cập nhật vào bộ nhớ.
 */
let cachedAccessToken = env.ZALO_OA_ACCESS_TOKEN;
let cachedRefreshToken = env.ZALO_REFRESH_TOKEN;
let tokenExpiresAt = 0; // unix ms

interface ZaloTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  error?: number;
  error_description?: string;
  error_reason?: string;
}

async function refreshAccessToken(): Promise<string> {
  const appId = env.ZALO_APP_ID;
  const appSecret = env.ZALO_APP_SECRET;
  const refreshToken = cachedRefreshToken;

  if (!appId || !appSecret || !refreshToken) {
    throw new Error("Thiếu ZALO_APP_ID, ZALO_APP_SECRET hoặc ZALO_REFRESH_TOKEN");
  }

  console.log("[Zalo Token] Đang refresh access token...");

  const res = await fetch("https://oauth.zaloapp.com/v4/oa/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      secret_key: appSecret,
    },
    body: new URLSearchParams({
      app_id: appId,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  const data = (await res.json()) as ZaloTokenResponse;

  if (data.error || !data.access_token) {
    console.error("[Zalo Token] Refresh thất bại:", data);
    throw new Error(`Zalo refresh token lỗi: ${data.error_description || data.error_reason || data.error}`);
  }

  // Cập nhật cache
  cachedAccessToken = data.access_token;
  if (data.refresh_token) {
    cachedRefreshToken = data.refresh_token;
    console.log("[Zalo Token] Refresh token mới đã được cập nhật");
  }

  // expires_in tính bằng giây, trừ 5 phút buffer
  const expiresIn = (data.expires_in ?? 3600) - 300;
  tokenExpiresAt = Date.now() + expiresIn * 1000;

  console.log("[Zalo Token] Access token mới, hết hạn sau", expiresIn, "giây");
  return cachedAccessToken;
}

/**
 * Trả về access token hợp lệ, tự động refresh nếu sắp hết hạn.
 */
export async function getValidAccessToken(): Promise<string> {
  const now = Date.now();

  // Nếu token còn hạn (và đã được set) thì dùng luôn
  if (cachedAccessToken && tokenExpiresAt > now) {
    return cachedAccessToken;
  }

  // Cần refresh
  return refreshAccessToken();
}
