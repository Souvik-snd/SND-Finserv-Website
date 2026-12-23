module.exports = {
  apps: [
    { name: "web", cwd: "./frontend", script: "npm", args: "run start" },
    { name: "los", cwd: "./backend-los", script: "dist/main.js", node_args: "--env-file=.env" },
    { name: "ai", cwd: "./ai-chatbot", script: ".venv/bin/uvicorn", interpreter: "none", args: "app.main:app --host 127.0.0.1 --port 8000 --env-file .env" },
  ],
};
