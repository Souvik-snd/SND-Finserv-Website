const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const cwd = path.join(__dirname, "..", "ai-chatbot");
const python = path.join(cwd, ".venv", ...(process.platform === "win32" ? ["Scripts", "python.exe"] : ["bin", "python"]));
if (!fs.existsSync(python)) { console.error("Create ai-chatbot/.venv first (see README)."); process.exit(1); }
const envFile = fs.existsSync(path.join(cwd, ".env")) ? ".env" : ".env.example";
spawn(python, ["-m", "uvicorn", "app.main:app", "--port", "8000", "--env-file", envFile], { cwd, stdio: "inherit" })
  .on("exit", (code) => process.exit(code ?? 1));
