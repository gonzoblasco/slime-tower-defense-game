import './style.css';
import { App } from './app';
import { installTestHook } from './test-hook';

const app = new App();
app.start();
installTestHook(app);
