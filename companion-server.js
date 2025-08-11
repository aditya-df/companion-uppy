import "dotenv/config";
import https from "https";
import fs from "fs";
import express from "express";
import session from "express-session";
import companion from "@uppy/companion";

// Ignore self-signed certificates in development
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const app = express();
// const key = fs.readFileSync("./ssl/key.pem");
// const cert = fs.readFileSync("./ssl/cert.pem");

app.get("/", (req, res) => {
  res.send("IT'S WORKING!");
});
const httpsOptions = {
  key: fs.readFileSync("./ssl/cert.key"),
  cert: fs.readFileSync("./ssl/cert.pem"),
};
// Companion requires body-parser and express-session middleware.
// You can add it like this if you use those throughout your app.
//
// If you are using something else in your app, you can add these
// middlewares in the same subpath as Companion instead.
app.use(
  session({
    secret: process.env.COMPANION_SECRET,
    resave: false,
    saveUninitialized: true,
  })
);

const companionOptions = {
  providerOptions: {
    drive: {
      key: process.env.GOOGLE_DRIVE_KEY,
      secret: process.env.GOOGLE_DRIVE_SECRET,
    },
  },
  server: {
    host: "localhost:3020",
    protocol: "http",
    // Default installations normally don't need a path.
    // However if you specify a `path`, you MUST specify
    // the same path in `app.use()` below,
    // e.g. app.use('/companion', companionApp)
    // path: '/companion',
  },
  filePath: "./tmp",
  secret: process.env.COMPANION_SECRET,
  corsOrigins: true,
  uploadUrls: ["https://localhost/api/xhr-upload"],
};

const { app: companionApp } = companion.app(companionOptions);
app.use(companionApp);

const server = https.createServer(httpsOptions, app).listen(3020, () => {
  console.log("Companion running on http://localhost:3020");
});
companion.socket(server);
