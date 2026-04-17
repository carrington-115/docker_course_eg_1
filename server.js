import express from "express";
import { config } from "dotenv";
import bodyParser from "body-parser";
import fs from "fs";

config();
const app = express();
console.log("Server is running on port:", process.env.PORT);

const dirPath = process.cwd();
console.log("Current working directory:", dirPath);

export const generateUserLogs = async ({ username, age, password }) => {
  const logMessage = `
  ==== NEW USER CREATED ====
    Username: ${username}   
    Age: ${age}
    Password: ${password}
  User accessed the create-user route at ${new Date().toISOString()}\n`;
  try {
    await fs.promises.mkdir(`${dirPath}/public/logs`, { recursive: true });
    await fs.promises.appendFile(
      `${dirPath}/public/logs/user_logs_${username}.txt`,
      logMessage,
    );
    console.log("User log has been saved.");
  } catch (err) {
    console.error("Error writing to log file:", err);
  }
};

app.use([
  express.json(),
  express.urlencoded({ extended: false }),
  bodyParser.urlencoded({ extended: false }),
  express.static("/public"),
]);

app.get("/", (_, res) => {
  console.log("Received request for root route");
  return res.json({
    message: "Welcome. This is a test message. Another addition",
  });
});

app.post("/create-user", async (req, res) => {
  const { username, age, password } = req.body;
  if (!username || !age || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  await generateUserLogs({ username, age, password });
  return res.status(201).json({ message: "User created successfully" });
});

app.get("/create-user", (_, res) => {
  res.sendFile(`${dirPath}/public/index.html`);
});

app.get("/logs/:username", async (req, res) => {
  const { username } = req.params;
  const logFilePath = `${dirPath}/public/logs/user_logs_${username}.txt`;
  try {
    if (fs.existsSync(logFilePath)) {
      const logContent = await fs.promises.readFile(logFilePath, "utf-8");
      return res.type("text/plain").send(logContent);
    } else {
      return res.status(404).json({ error: "Log file not found for user" });
    }
  } catch (err) {
    console.error("Error reading log file:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(process.env.PORT);
