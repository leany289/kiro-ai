/**
 * HEXORA — PM2 ecosystem
 * Cluster-mode ready, automatic shard distribution.
 */
module.exports = {
  apps: [
    {
      name: "hexora",
      script: "dist/index.js",
      exec_mode: "cluster",
      instances: process.env.PM2_INSTANCES || "max",
      max_memory_restart: "1G",
      node_args: "--enable-source-maps",
      env: {
        NODE_ENV: "production",
      },
      error_file: "logs/hexora.err.log",
      out_file: "logs/hexora.out.log",
      merge_logs: true,
      time: true,
      kill_timeout: 10000,
      listen_timeout: 10000,
      autorestart: true,
      watch: false,
    },
  ],
};
