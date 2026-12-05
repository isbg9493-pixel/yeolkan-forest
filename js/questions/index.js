// 단원 id → 문제 만들기 모듈
import * as u1 from './u1.js';
import * as u2 from './u2.js';
import * as u3 from './u3.js';
import * as u4 from './u4.js';
import * as u5 from './u5.js';
import * as u6 from './u6.js';
import * as u7 from './u7.js';
import * as u8 from './u8.js';
import { shuffle } from '../ui.js';

const MODS = { u1, u2, u3, u4, u5, u6, u7, u8 };

export function makeQuestion(unitId, type, stage) {
  return MODS[unitId].gen(type, stage);
}

export function makeQuestions(unitId, stage, count = 5) {
  const qs = [];
  for (let i = 0; i < count; i++) {
    const type = stage.types[i % stage.types.length];
    qs.push(makeQuestion(unitId, type, stage));
  }
  return stage.types.length > 1 ? shuffle(qs) : qs;
}
