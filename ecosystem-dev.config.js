const NODE_OPTIONS = '--max-old-space-size=8192';

module.exports = {
  apps: [
    {
      name: 'nestjs-backend',
      script: 'npm run start',
      watch: ['src'],
      exec_mode: 'fork',
      instances: 1,

      error_file: './.pm2/err.log',
      out_file: './.pm2/out.log',
      max_restarts: 5,
      autorestart: true,
      restart_delay: 5000,
      ignore_watch: ['node_modules', 'logs', 'docker-data'],
      max_memory_restart: '800M',
      env: {
        NODE_ENV: 'dev',
        DEBUG: 'backend:*',
        NODE_OPTIONS,
      },
      env_test: {
        NODE_ENV: 'test',
        DEBUG: 'backend:*',
        NODE_OPTIONS,
      },
    },
  ],
};
