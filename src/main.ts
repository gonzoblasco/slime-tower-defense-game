import './style.css';
import { App } from './app';
import { installTestHook } from './test-hook';

const app = new App();
app.start();
// Only test builds (vite build --mode test) expose window.__td; the public build drops it.
if (import.meta.env.MODE === 'test') installTestHook(app);
