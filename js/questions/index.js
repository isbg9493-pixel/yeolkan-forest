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
