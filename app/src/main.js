import { createSSRApp } from 'vue';
import { createPinia } from 'pinia';
import './styles/app-global.scss';
import App from './App.vue';

export function createApp() {
  const app = createSSRApp(App);
  app.use(createPinia());
  return {
    app,
  };
}
