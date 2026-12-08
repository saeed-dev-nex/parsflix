import { generateToken } from "./jwtHelper.js";

export const tokenSender = async (data) => {
  const tokenPayload = {
    userId: data.id,
    role: data.role,
    // Session generation: protect() rejects tokens whose version no
    // longer matches the user's row, so logout / password reset / admin
    // block can revoke every outstanding session at once.
    tokenVersion: data.tokenVersion ?? 0,
  };
  const token = await generateToken(tokenPayload);
  return token;
};
