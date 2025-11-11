const { google } = require("googleapis");
const { db, saveDb } = require("./db");
require("dotenv").config();

const oauthClient = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_OAUTH_CALLBACK_URL
);

const getGoogleOauthUrl = () => {
  const scopes = [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
  ];
  return oauthClient.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: scopes,
  });
};

const getGoogleUser = async (code) => {
  const { tokens } = await oauthClient.getToken(code);
  oauthClient.setCredentials(tokens);
  const oauth2 = google.oauth2({ version: "v2", auth: oauthClient });
  const { data } = await oauth2.userinfo.get();
  return data;
};

const updateOrCreateUserFromOauth = async (oauthUserInfo) => {
  const { id: googleId, verified_email: isVerified, email } = oauthUserInfo;
  const { v4: uuidv4 } = require("uuid");

  const existingUser = db.users.find((user) => user.email === email);

  if (existingUser) {
    existingUser.googleId = googleId;
    existingUser.isVerified = isVerified || existingUser.isVerified;
    if (!existingUser.id) {
      existingUser.id = uuidv4();
    }
    if (!existingUser.info) {
      existingUser.info = {
        hairColor: "",
        favoriteFood: "",
        bio: "",
      };
    }
    saveDb();
    return existingUser;
  } else {
    const newUser = {
      id: uuidv4(),
      email,
      googleId,
      isVerified,
      info: {
        hairColor: "",
        favoriteFood: "",
        bio: "",
      },
    };

    db.users.push(newUser);
    saveDb();
    return newUser;
  }
};

module.exports = {
  getGoogleOauthUrl,
  getGoogleUser,
  updateOrCreateUserFromOauth,
};
