module.exports = {
  apps: [{
    name: "pulsecloud-marketing",
    cwd: __dirname,
    script: "./server.mjs",
    node_args: "--env-file-if-exists=.env",
    instances: 1,
    exec_mode: "fork",
    kill_timeout: 8000,
    restart_delay: 2000,
    env: { NODE_ENV: "production" },
  }],
};
