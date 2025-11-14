module.exports = {
    apps: [
      {
        name: 'API',
        script: 'dist/main.js',
  
        // Options reference: https://pm2.io/doc/en/runtime/reference/ecosystem-file/
        // args: 'one two',
        instances: 2,
        autorestart: true,
        watch: false,
        max_memory_restart: '1G', //ask
        // env: {
        //   NODE_ENV: 'production',
        // },
        // env_production: {
        //   NODE_ENV: 'production',
        // },
      },
    ],
  };
  