const config = require('./ecosystem.config.js');

module.exports = {
  apps: [
    {
      ...config.apps[0],
      name: 'nestjs-backend',
      script: './dist/src/main.js',
      watch: ['dist/src'],
      exec_mode: 'cluster',
      instances: 2,
    },
  ],
};
