import { bootDouyinMiniGame } from './app';
import { getTT } from '../platform/douyin';

const tt = getTT();
if (tt && tt.createCanvas) {
  bootDouyinMiniGame();
} else {
  console.warn('[Douyin MiniGame] tt.createCanvas not found; skipping native Douyin boot.');
}
