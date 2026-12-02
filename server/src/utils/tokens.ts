import { JwtPayload } from "jsonwebtoken";

interface TokenPayload extends JwtPayload {
  id: string;
}

export const isTokenPayload = (
  payload: string | JwtPayload
): payload is TokenPayload =>
  typeof payload !== "string" && typeof payload.id === "string";
