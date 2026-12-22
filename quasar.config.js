import { defineConfig } from '#q-app'

export default defineConfig(() => {
  return {
    boot: [],
    css: ['app.scss'],
    extras: ['roboto-font', 'material-icons'],
    build: {
      target: {},
      vueRouterMode: 'hash',
      publicPath: process.env.PUBLIC_PATH || './',
      define: {
        'process.env.API_URL': JSON.stringify(process.env.API_URL || 'http://localhost:3000'),
      },
    },
    devServer: {
      open: true,
    },
    framework: {
      config: {},
      plugins: ['Notify', 'Dialog'],
    },
    animations: [],
  }
})
