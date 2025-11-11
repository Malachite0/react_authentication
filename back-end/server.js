const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { db, saveDb } = require("./db");
const { sendEmail } = require("./sendEmail");
const {
  getGoogleOauthUrl,
  getGoogleUser,
  updateOrCreateUserFromOauth,
} = require("./googleOauthUtil");
require("dotenv").config();

const app = express();
app.use(express.json());

app.post("/api/sign-up", async (req, res) => {
  const { email, password } = req.body;

  // Make sure there is no user with the email already in the database
  const matching_user = db.users.find((user) => user.email === email);
  if (matching_user) {
    return res.sendStatus(409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const id = uuidv4();
  const verificationString = uuidv4();

  const startingInfo = {
    hairColor: "",
    favoriteFood: "",
    bio: "",
  };

  db.users.push({
    id,
    email,
    passwordHash,
    info: startingInfo,
    isVerified: false,
    verificationString,
  });
  saveDb();

  try {
    sendEmail({
      to: email,
      from: process.env.EMAIL_FROM,
      subject: "please verify your email",
      text: `Thanks for signing up to verify your email please click here: 
      ${process.env.FRONTEND_URL}/verify-email/${verificationString}`,
    });
  } catch (e) {
    console.log(e);
    res.sendStatus(500);
  }

  jwt.sign(
    {
      id,
      email,
      info: startingInfo,
      isVerified: false,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "2d",
    },
    (err, token) => {
      if (err) {
        return res.status(500).send(err);
      }

      res.json({ token });
    }
  );
});

app.post("/api/log-in", async (req, res) => {
  const { email, password } = req.body;

  const user = db.users.find((user) => user.email === email);
  if (!user) return res.sendStatus(401);

  const passwordIsCorrect = await bcrypt.compare(password, user.passwordHash);

  if (passwordIsCorrect) {
    const { id, email, info, isVerified } = user;
    jwt.sign(
      {
        id,
        email,
        info,
        isVerified,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2d",
      },
      (err, token) => {
        if (err) {
          return res.status(500).send(err);
        }

        res.json({ token });
      }
    );
  } else {
    res.sendStatus(401);
  }
});

app.put("/api/users/:userId", (req, res) => {
  const { authorization } = req.headers;
  const { userId } = req.params;

  if (!authorization) {
    return res.status(401).json({ message: "No authorization header sent" });
  }

  const user = db.users.find((user) => user.id === userId);

  if (!user) {
    return res.sendStatus(404);
  }

  const token = authorization.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
    if (err) return res.status(401).json({ message: "Unable to verify token" });

    const { id, isVerified } = decoded;

    if (id !== userId)
      return res
        .status(403)
        .json({ message: "Not allowed to update that userid" });

    if (!isVerified)
      return res.status(403).json({ message: "Email must be verified" });

    const { favoriteFood, hairColor, bio } = req.body;
    const updates = { favoriteFood, hairColor, bio };

    user.info.favoriteFood = updates.favoriteFood || user.info.favoriteFood;
    user.info.hairColor = updates.hairColor || user.info.hairColor;
    user.info.bio = updates.bio || user.info.bio;

    saveDb();

    jwt.sign(
      {
        ...user,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2d",
      },
      (err, token) => {
        if (err) {
          return res.status(500).send(err);
        }

        res.json({ token });
      }
    );
  });
});

app.put("/api/verify-email", async (req, res) => {
  const { verificationString } = req.body;
  const user = db.users.find(
    (user) => user.verificationString === verificationString
  );

  if (!user) {
    return res
      .status(401)
      .json({ message: "the email verification code is incorrect" });
  }

  user.isVerified = true;
  saveDb();

  const { id, email, info, isVerified } = user;
  jwt.sign(
    { id, email, isVerified, info },
    process.env.JWT_SECRET,
    {
      expiresIn: "2d",
    },
    (err, token) => {
      if (err) {
        return res.status(500).send(err);
      }
      res.json({ token });
    }
  );
});

app.put("/api/forgot-password/:email", async (req, res) => {
  const { email } = req.params;

  const user = db.users.find((user) => user.email === email);
  if (!user) {
    // Avoid account enumeration: respond with 200 even if user doesn't exist
    return res.sendStatus(200);
  }

  const passwordResetCode = uuidv4();

  user.passwordResetCode = passwordResetCode;
  saveDb();

  try {
    await sendEmail({
      to: email,
      from: process.env.EMAIL_FROM,
      subject: "Password Reset",
      text: `
      To reset your password click this link:
      ${process.env.FRONTEND_URL}/reset-password/${passwordResetCode}
      `,
    });
    res.sendStatus(200);
  } catch (e) {
    console.log(e);
    res.sendStatus(500);
  }
});

app.put("/api/users/:passwordResetCode/reset-password", async (req, res) => {
  const { passwordResetCode } = req.params;
  const { newPassword } = req.body;

  const user = db.users.find(
    (user) => user.passwordResetCode === passwordResetCode
  );

  if (!user) {
    return res.sendStatus(404);
  }

  const newPasswordHash = await bcrypt.hash(newPassword, 10);
  user.passwordHash = newPasswordHash;
  delete user.passwordResetCode;

  saveDb();

  res.sendStatus(200);
});

app.get("/api/auth/google/url", (req, res) => {
  const url = getGoogleOauthUrl();
  res.status(200).json({ url });
});

app.get("/auth/google/callback", async (req, res) => {
  const { code } = req.query;

  const oauthUserInfo = await getGoogleUser(code);
  const createdUser = await updateOrCreateUserFromOauth(oauthUserInfo);
  const { id, isVerified, email, info } = createdUser;

      jwt.sign(
    { id, isVerified, email, info },
    process.env.JWT_SECRET,
    (err, token) => {
      if (err) return res.sendStatus(500);
      res.redirect(
        `${process.env.FRONTEND_URL}/log-in?token=${token}`
      );
    }
  );
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
