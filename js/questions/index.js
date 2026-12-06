// 단원 id → 문제 만들기 모듈. u1~u8 은 단원마다 파일, 초1~중3 은 학년마다 파일(e1.js … m3.js)
import * as u1 from './u1.js';
import * as u2 from './u2.js';
import * as u3 from './u3.js';
import * as u4 from './u4.js';
import * as u5 from './u5.js';
import * as u6 from './u6.js';
import * as u7 from './u7.js';
import * as u8 from './u8.js';
import * as e1 from './e1.js';
import * as e2 from './e2.js';
import * as e3 from './e3.js';
import * as e4 from './e4.js';
import * as e5 from './e5.js';
import * as e6 from './e6.js';
import * as m1 from './m1.js';
import * as m2 from './m2.js';
import * as m3 from './m3.js';
import { shuffle } from '../ui.js';

const MODS = { u1, u2, u3, u4, u5, u6, u7, u8, e1, e2, e3, e4, e5, e6, m1, m2, m3 };

// 초1~중3 생성기의 원본은 wonri-engine(MKL WORLD 공용 엔진, v1/gen/yk)이다 (M7).
// 시작할 때 엔진 모듈로 바꿔 끼우고, 엔진을 못 불러오면(오프라인·주소 문제) 이 폴더의 사본(e1~m3.js)을 그대로 쓴다.
// u1~u8(6·7세·초1·2 열칸숲 단원)은 아직 엔진에 없어서 이 폴더 것만 쓴다.
const ENGINE_GEN = [new URL('../../../wonri-engine/v1/gen/yk/', import.meta.url).href, 'https://isbg9493-pixel.github.io/wonri-engine/v1/gen/yk/'];
const ENGINE_GRADES = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'm1', 'm2', 'm3'];
export let genSource = 'local';
export async function loadEngineGens(wait = 4000) {
  for (const base of ENGINE_GEN) {
    try {
      const mods = await Promise.race([
        Promise.all(ENGINE_GRADES.map((g) => import(base + g + '.js'))),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), wait)),
      ]);
      ENGINE_GRADES.forEach((g, i) => { if (mods[i] && typeof mods[i].gen === 'function') MODS[g] = mods[i]; });
      genSource = 'engine';
      return true;
    } catch (e) { console.warn('[questions] 엔진 생성기를 못 불러옴 → 사본 사용', base, e); }
  }
  return false;
}

function modOf(unitId) {
  return MODS[unitId] || MODS[unitId.slice(0, 2)] || u1;
}

export function makeQuestion(unitId, type, stage) {
  return modOf(unitId).gen(type, stage);
}

export function makeQuestions(unitId, stage, count = 5) {
  const qs = [];
  for (let i = 0; i < count; i++) {
    const type = stage.types[i % stage.types.length];
    qs.push(makeQuestion(unitId, type, stage));
  }
  return stage.types.length > 1 ? shuffle(qs) : qs;
}
