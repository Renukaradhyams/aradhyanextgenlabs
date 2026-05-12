module.exports = {
  apps: [
    {
      name: 'smilecare-api',
      script: 'server.js',
      cwd: '/var/www/smilecare-portal',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
