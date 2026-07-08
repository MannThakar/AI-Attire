import express from "express";
import config from "./config";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import prismaClient from "./config/database";
import { signInSchema, signUpSchema } from "./schema/auth";
import { password as bunPassword } from "bun";

const app = express();

app.use(express.json());

// Authentication

//Signup
app.post("/sign-up", async (req, res) => {
  const { username, email, password } = req.body ?? {};

  const { success, error } = signUpSchema.safeParse({
    username,
    email,
    password,
  });

  if (!success) {
    return res.status(400).send({
      status: 400,
      message: JSON.parse(error?.message),
    });
  }

  const isUserExist = await prismaClient.users.findUnique({
    where: {
      email,
    },
  });

  if (isUserExist) {
    return res.status(400).send({
      status: 400,
      message: "User already exist with this email please sign in instead",
    });
  }

  const hashedPassword = await bunPassword.hash(password, {
    algorithm: "bcrypt",
  });

  const newUser = await prismaClient.users.create({
    data: {
      username,
      email,
      password: hashedPassword,
    },
  });

  if (!newUser) {
    return res.status(400).send({
      status: 400,
      message: "Something went wrong",
    });
  }

  return res.status(200).send({
    status: 200,
    message: newUser?.user_id,
  });
});

//Signin
app.post("/sign-in", async (req, res) => {
  const { email, password } = req.body ?? {};

  const { success, error } = signInSchema.safeParse({
    email,
    password,
  });

  if (!success) {
    return res.status(400).send({
      status: 400,
      message: JSON.parse(error?.message),
    });
  }

  const isUserExist = await prismaClient.users.findUnique({
    where: {
      email,
    },
  });

  if (!isUserExist || Object.keys(isUserExist).length === 0) {
    return res.status(400).send({
      status: 400,
      message: "User does not exist please sign up instead",
    });
  }

  const isPasswordMatch = await bunPassword.verify(
    password,
    isUserExist.password,
  );

  if (!isPasswordMatch) {
    return res.status(400).send({
      status: 400,
      message: "Invalid credentials please try again",
    });
  }

  const accessToken = jwt.sign(
    {
      user_id: isUserExist.user_id,
      username: isUserExist.username,
      email: isUserExist.email,
    },
    config.JWT_SECRET as string,
    {
      expiresIn: config.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    },
  );

  const refreshToken = jwt.sign(
    {
      user_id: isUserExist.user_id,
      username: isUserExist.username,
      email: isUserExist.email,
    },
    config.JWT_REFRESH_SECRET as string,
    {
      expiresIn: config.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    },
  );

  if (!accessToken || !refreshToken) {
    return res.status(400).send({
      status: 400,
      message: "Something went wrong",
    });
  }

  return res.status(200).send({
    status: 200,
    message: {
      accessToken,
      refreshToken,
    },
  });
});

// Refresh Token
app.post("/refresh-token", async (req, res) => {
  const { refreshToken } = req.body ?? {};

  if (!refreshToken) {
    return res.status(400).json({
      success: 400,
      message: "Refresh token is required",
    });
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      config.JWT_REFRESH_SECRET as string,
    );

    const newAccessToken = jwt.sign(
      {
        user_id: (decoded as JwtPayload)?.user_id,
        username: (decoded as JwtPayload)?.username,
        email: (decoded as JwtPayload)?.email,
      },
      config.JWT_SECRET as string,
      {
        expiresIn: config.JWT_EXPIRES_IN as SignOptions["expiresIn"],
      },
    );

    return res.status(200).json({
      success: 200,
      message: {
        accessToken: newAccessToken,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: 400,
      message: "Invalid refresh token",
    });
  }
});

// Routes

app.post("/categories", async (req, res) => {});

//Categories

app.listen(config?.PORT, () => {
  console.log(`Server running on port http://localhost:${config?.PORT}/`);
});
