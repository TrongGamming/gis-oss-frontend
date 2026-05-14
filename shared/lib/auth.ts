// src/shared/lib/auth.ts
import { jwtVerify, SignJWT, type JWTPayload } from 'jose';

// Lấy Secret Key từ biến môi trường. Bắt buộc phải mã hóa thành Uint8Array cho jose
const getJwtSecretKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length === 0) {
    throw new Error('Biến môi trường JWT_SECRET chưa được thiết lập!');
  }
  return new TextEncoder().encode(secret);
};

/**
 * Xác thực token JWT
 * @param token Chuỗi JWT lấy từ Cookie hoặc Header
 * @returns Payload nếu hợp lệ, null nếu token sai hoặc hết hạn
 */
export async function verifyAuth(token: string): Promise<JWTPayload | null> {
  try {
    const verified = await jwtVerify(token, getJwtSecretKey());
    return verified.payload;
  } catch (error) {
    // Không ném lỗi ra ngoài để tránh sập server, chỉ log nội bộ nếu cần
    console.error('[JWT_VERIFY_ERROR]: Token không hợp lệ hoặc đã hết hạn.');
    return null;
  }
}

/**
 * Tạo token JWT mới (Dùng khi người dùng đăng nhập thành công)
 * @param payload Dữ liệu muốn nhúng vào token (vd: userId, role)
 */
export async function signAuth(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1d') // Token hết hạn sau 1 ngày (điều chỉnh theo nhu cầu)
    .sign(getJwtSecretKey());
}