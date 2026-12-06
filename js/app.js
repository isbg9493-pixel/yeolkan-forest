// 시작: 데이터·기록을 읽고 화면을 등록한 뒤 시작 화면을 띄운다
import { loadStore, store } from './store.js';
import { setVoicePrefs } from './sound.js';
import { loadData } from './data.js';
import { loadEngineGens } from './questions/index.js';
import { register, go } from './router.js';
import * as start from './screens/start.js';
import * as village from './screens/village.js';
import * as map from './screens/map.js';
import * as play from './screens/play.js';
import * as reward from './screens/reward.js';
import * as hatch from './screens/hatch.js';
import * as dex from './screens/dex.js';
import * as room from './screens/room.js';
import * as parent from './screens/parent.js';
import * as sleep from './screens/sleep.js';
import * as road from './screens/road.js';

const views = { start, village, map, play, reward, hatch, dex, room, parent, sleep, road };
for (const [name, v] of Object.entries(views)) register(name, v);

async function boot() {
  const app = document.getElementById('app');
  try {
    await Promise.all([loadData(), loadStore(), loadEngineGens().catch(() => false)]);
    setVoicePrefs({ name: store.state.settings.voice, rate: store.state.settings.rate });
    go('start');
  } catch (e) {
    console.error(e);
    app.innerHTML = '<section class="screen center"><div class="card"><h2>앗, 숲길이 막혔어요</h2><p>잠시 뒤 새로고침해 주세요.</p></div></section>';
  }
}

boot();
