import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { mountDouyinGameOnCanvas } from './douyin-game/app';
import './styles/theme.css';

const params = new URLSearchParams(window.location.search);
const isDouyinCanvasPreview = params.get('douyin') === '1';

if (isDouyinCanvasPreview) {
  const root = document.getElementById('root')!;
  root.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'app-viewport';
  const shell = document.createElement('div');
  shell.className = 'mobile-shell';
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  shell.appendChild(canvas);
  wrap.appendChild(shell);
  root.appendChild(wrap);
  mountDouyinGameOnCanvas(canvas);
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
