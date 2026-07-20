import { type NextFunction, type Request, type Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config";

const authenticationUser = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).send({
      status: 401,
      message: "Access token is required",
    });
  }

  const [bearer, accessToken] = token.split(" ") ?? [];

  if (bearer !== "Bearer" || !accessToken) {
    return res.status(401).send({
      status: 401,
      message: "Access token is required",
    });
  }

  try {
    const decoded = jwt.verify(
      accessToken,
      config.JWT_SECRET as string,
    ) as JwtPayload;

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).send({
      status: 401,
      message: "Invalid or expired access token",
    });
  }
};

export default authenticationUser;
