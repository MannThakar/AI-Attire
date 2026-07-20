import fs from "fs";
import express from "express";
import config from "./config";
import path from "path";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import prismaClient from "./config/database";
import { signInSchema, signUpSchema } from "./schema/auth";
import { password as bunPassword } from "bun";
import authenticationUser from "./middleware/authenticationUser";

const app = express();

app.use(express.json());
app.use(express.static(path.join(process.cwd(), "public")));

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
      expiresIn: config.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"],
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

//Categories
app.get("/categories", authenticationUser, async (req, res) => {
  try {
    const attireCategories = await prismaClient.categories.findMany({
      select: {
        title: true,
        slug: true,
        thumbnail: true,
      },
    });

    const response = attireCategories?.length
      ? attireCategories?.map((category) => ({
          ...category,
          thumbnail: `${config.BASE_URL}${category?.thumbnail}`,
        }))
      : attireCategories;

    return res.status(200).send({
      status: 200,
      data: response,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      data: error instanceof Error ? error.message : String(error),
    });
  }
});

app.get("/categories/:categoryId", authenticationUser, async (req, res) => {
  const { categoryId } = req.params;

  if (!categoryId) {
    return res.status(400).send({
      status: 400,
      message: "Category is required",
    });
  }

  try {
    const style = await prismaClient.style.findMany({
      where: {
        category_id: Number(categoryId),
      },
      select: {
        title: true,
        sample_image: true,
        prompt: true,
      },
    });

    const response = style?.length
      ? style?.map((sty) => ({
          ...sty,
          sample_image: `${config.BASE_URL}/${sty?.sample_image}`,
        }))
      : style;

    return res.status(200).send({
      status: 200,
      data: response,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      data: error instanceof Error ? error.message : String(error),
    });
  }
});

app.get("/styles/:styleId", authenticationUser, async (req, res) => {
  const { styleId } = req.params;

  if (!styleId) {
    return res.status(400).send({
      status: 400,
      message: "Style is required",
    });
  }

  try {
    const individualStyle = await prismaClient.style.findUnique({
      where: {
        style_id: Number(styleId),
      },
      select: {
        title: true,
        sample_image: true,
        prompt: true,
      },
    });

    const response = individualStyle
      ? {
          ...individualStyle,
          sample_image: `${config.BASE_URL}/${individualStyle?.sample_image}`,
        }
      : individualStyle;

    return res.status(200).send({
      status: 200,
      data: response,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      data: error instanceof Error ? error.message : String(error),
    });
  }
});

app.post("/favourites/:favouriteId", authenticationUser, async (req, res) => {
  const { favouriteId } = req.params ?? {};
  const { user } = req ?? {};

  if (!favouriteId) {
    return res.status(400).send({
      status: 400,
      message: "Favourite is required",
    });
  }

  try {
    const favourite = await prismaClient.favourites.findUnique({
      where: {
        favourite_id: Number(favouriteId),
      },
    });

    if (favourite) {
      await prismaClient.favourites.delete({
        where: {
          favourite_id: favourite?.favourite_id,
        },
      });

      return res.status(200).send({
        status: 200,
        message: "Favourite removed successfully",
      });
    }

    await prismaClient.favourites.create({
      data: {
        style_id: Number(favouriteId),
        user_id: user?.user_id,
      },
    });

    return res.status(200).send({
      status: 200,
      message: "Favourite added successfully",
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      data: error instanceof Error ? error.message : String(error),
    });
  }
});

app.get("/favourites", authenticationUser, async (req, res) => {
  const { user } = req ?? {};

  if (!user) {
    return res.status(400).send({
      status: 400,
      message: "User is required",
    });
  }

  try {
    const favourites = await prismaClient.favourites.findMany({
      where: {
        user_id: user.user_id,
      },
      select: {
        favourite_id: true,
        style: {
          select: {
            style_id: true,
            title: true,
            sample_image: true,
            prompt: true,
          },
        },
      },
    });

    const response = favourites?.map((favourite) => ({
      ...favourite,
      style: {
        ...favourite.style,
        sample_image: favourite?.style?.sample_image
          ? `${config.BASE_URL}/${favourite?.style?.sample_image}`
          : null,
      },
    }));

    return res.status(200).send({
      status: 200,
      data: response,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      data: error instanceof Error ? error.message : String(error),
    });
  }
});

app.listen(config?.PORT, () => {
  console.log(`Server running on port http://localhost:${config?.PORT}/`);
});
