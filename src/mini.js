import './main.js';
import { connectTelegram } from './telegram.js';

// A slow or blocked SDK must not prevent the regular web preview from starting.
function connect() {
  connectTelegram(window.Telegram?.WebApp, document.querySelector('#app'), document.documentElement.style);
}
if (window.Telegram?.WebApp) connect();
else document.querySelector('#telegram-sdk').addEventListener('load', connect, {once:true});
