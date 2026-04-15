import express from "express";
import fileUpload from "express-fileupload";
import fs from "fs";
import unzipper from "unzipper";
import path from "path";

const app = express();

app.use(express.json());
app.use(fileUpload());

// static files (واجهة الموقع)
app.use(express.static("public"));

let users = [];
let projects = [];

/* =========================
   HOME PAGE
========================= */
app.get("/", (req, res) => {
  res.send("🚀 Vercel Clone is Running!");
});

/* =========================
   REGISTER
========================= */
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  users.push({ username, password });
  res.json({ success: true });
});

/* =========================
   LOGIN
========================= */
app.post("/login", (req, res) => {
  const user = users.find(
    (u) =>
      u.username === req.body.username &&
      u.password === req.body.password
  );

  if (!user) return res.json({ error: "Wrong data" });

  res.json({ success: true });
});

/* =========================
   DEPLOY PROJECT
========================= */
app.post("/deploy", async (req, res) => {
  if (!req.files || !req.files.file) {
    return res.json({ error: "No file uploaded" });
  }

  const file = req.files.file;
  const projectId = Date.now().toString();

  const zipPath = `./${projectId}.zip`;
  const extractPath = `./sites/${projectId}`;

  await file.mv(zipPath);

  await fs.createReadStream(zipPath)
    .pipe(unzipper.Extract({ path: extractPath }))
    .promise();

  fs.unlinkSync(zipPath);

  projects.push({
    id: projectId,
    name: file.name,
  });

  res.json({
    success: true,
    url: `/site/${projectId}`,
  });
});

/* =========================
   LIST PROJECTS
========================= */
app.get("/projects", (req, res) => {
  res.json(projects);
});

/* =========================
   SERVE WEBSITES
========================= */
app.use("/site/:id", (req, res, next) => {
  const sitePath = path.join(
    process.cwd(),
    "sites",
    req.params.id
  );

  if (fs.existsSync(sitePath)) {
    express.static(sitePath)(req, res, next);
  } else {
    res.send("❌ Site not found");
  }
});

/* =========================
   START SERVER
========================= */
app.listen(3000, () =>
  console.log("🚀 Vercel Clone Running on port 3000")
);