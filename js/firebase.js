// Firebase 초기화와 익명 로그인. 화면은 이 파일을 직접 부르지 않고 store.js만 쓴다.
const V = '10.12.2';
const CDN = `https://www.gstatic.com/firebasejs/${V}`;

export async function initFirebase(config) {
  if (!config || !config.apiKey || !config.databaseURL) return null;
  const { initializeApp } = await import(`${CDN}/firebase-app.js`);
  const auth$ = await import(`${CDN}/firebase-auth.js`);
  const db$ = await import(`${CDN}/firebase-database.js`);

  const app = initializeApp(config);
  const auth = auth$.getAuth(app);

  // 이미 로그인된 사용자가 있으면 그대로, 없으면 익명 로그인
  const user = await new Promise((resolve, reject) => {
    const stop = auth$.onAuthStateChanged(auth, (u) => {
      if (u) { stop(); resolve(u); }
      else auth$.signInAnonymously(auth).catch((e) => { stop(); reject(e); });
    });
  });

  const db = db$.getDatabase(app);
  const base = `users/${user.uid}`;

  return {
    uid: user.uid,
    async read() {
      const snap = await db$.get(db$.ref(db, base));
      return snap.exists() ? snap.val() : null;
    },
    write(paths) {
      return db$.update(db$.ref(db, base), paths);
    },
    pushAttempt(a) {
      return db$.push(db$.ref(db, `${base}/attempts`), a);
    },
    isAnonymous() {
      return !!auth.currentUser && auth.currentUser.isAnonymous;
    },
    linkGoogle() {
      return auth$.linkWithPopup(auth.currentUser, new auth$.GoogleAuthProvider());
    }
  };
}
