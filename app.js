/* =========================================================
   تربية إسلامية 11 — بنك أسئلة تفاعلي (بنمط الامتحان الوزاري)
   إعداد: محمد الشكيلي — مدرسة حفص بن راشد
   ========================================================= */
(function () {
  'use strict';

  const UNITS = [
    { id: 1, title: 'قيمنا', short: 'قيمنا', icon: '💎', color: '#1f6f54' },
    { id: 2, title: 'من أحكام التلاوة: صفات الحروف', short: 'أحكام التلاوة', icon: '🕌', color: '#0e6a8a' },
    { id: 3, title: 'عقيدتنا', short: 'عقيدتنا', icon: '☝️', color: '#6d4aa8' },
    { id: 4, title: 'أسوتنا الحسنة', short: 'أسوتنا الحسنة', icon: '🌙', color: '#b06a12' },
    { id: 5, title: 'عبادتنا', short: 'عبادتنا', icon: '🤲', color: '#a8324a' },
    { id: 6, title: 'مجتمعنا المسلم', short: 'مجتمعنا المسلم', icon: '🤝', color: '#2f7a3b' }
  ];

  const LESSON_TITLES = {
    '1-1': 'القيم وأهميتها', '1-2': 'قيم حث عليها القرآن الكريم', '1-3': 'ثواب الشاكر الصابر', '1-4': 'من القيم الروحية', '1-5': 'من القيم الشخصية',
    '2-1': 'صفات الحروف', '2-2': 'الهمس والجهر', '2-3': 'الشدة والرخاوة', '2-4': 'الاستعلاء والإطباق وما يضادهما',
    '3-1': 'أدلة وجود الله تعالى', '3-2': 'من دلائل وحدانية الله تعالى', '3-3': 'أسماء الله الحسنى', '3-4': 'صفات الله تعالى', '3-5': 'حب الله وتعظيمه',
    '4-1': 'السراج المنير', '4-2': 'الرسول ﷺ الداعية', '4-3': 'الرسول ﷺ المربي', '4-4': 'الرسول ﷺ الإنسان', '4-5': 'حق الرسول ﷺ على أمته',
    '5-1': 'العبادة في الإسلام', '5-2': 'مكانة الصلاة في الإسلام', '5-3': 'فضل المحافظة على الصلاة', '5-4': 'من أحكام الإمامة في الصلاة', '5-5': 'من أحكام الصيام',
    '6-1': 'أسس بناء المجتمع المسلم', '6-2': 'أهداف المجتمع المسلم', '6-3': 'صفات المجتمع المسلم', '6-4': 'العلاقات بين أفراد المجتمع المسلم', '6-5': 'آفات تهدد المجتمع المسلم'
  };

  const RAW_BANK = window.ISLAM_BANK || [];
  const BANK = RAW_BANK.map((r, i) => ({
    id: i + 1, u: r.u, l: r.l, diff: r.d || 'متوسط', kind: r.k || 'mcq',
    q: r.q, opts: r.o || [], a: r.a, ans: r.ans || '', ex: r.e || '', src: r.s || 'extra'
  }));

  const LS_BEST = 'islam11_best_scores_v1';
  const LS_MODE = 'islam11_view_mode_v1';
  const MODES = {
    mobile: { emoji: '📱', label: 'عرض الجوال' },
    desktop: { emoji: '💻', label: 'عرض الكمبيوتر' }
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const fmt = (n) => Number(n).toLocaleString('en-US');

  /* ============ Toast ============ */
  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  /* ============ Meta helpers ============ */
  function unitMeta(id) { return UNITS.find(u => u.id === id) || { icon: '📘', color: '#1f6f54', title: 'الوحدة ' + id, short: 'الوحدة ' + id }; }
  function unitColor(id) { return unitMeta(id).color; }
  function unitIcon(id) { return unitMeta(id).icon; }
  function unitTitle(id) { return unitMeta(id).title; }
  function lessonTitle(u, l) { return LESSON_TITLES[u + '-' + l] || ('الدرس ' + l); }

  /* =========================================================
     SETUP
     ========================================================= */
  const setupState = {
    units: new Set(UNITS.map(u => u.id)), count: 20, kind: 'all', source: 'all',
    shuffleOptions: true, shuffleQuestions: true
  };

  function renderSetupUnits() {
    const wrap = $('#setup-units');
    wrap.innerHTML = UNITS.map(u => {
      const cnt = BANK.filter(q => q.u === u.id).length;
      const checked = setupState.units.has(u.id);
      return `<label class="setup-unit ${checked ? 'checked' : ''}" style="--uc:${u.color}">
        <input type="checkbox" data-unit="${u.id}" ${checked ? 'checked' : ''}>
        <span class="su-icon">${u.icon}</span>
        <span>${esc(u.short)}</span>
        <span class="su-count">${cnt}</span>
      </label>`;
    }).join('');
  }

  function kindMatches(q, kind) {
    if (kind === 'all') return true;
    if (kind === 'mcq') return q.kind === 'mcq';
    return q.kind === kind;
  }

  function filteredPool() {
    return BANK.filter(q => setupState.units.has(q.u) && kindMatches(q, setupState.kind) && (setupState.source === 'all' || q.src === setupState.source));
  }

  function updateSetupSummary() {
    const pool = filteredPool();
    const n = setupState.count === 'all' ? pool.length : Math.min(setupState.count, pool.length);
    $('#setup-summary').innerHTML = `الأسئلة المتاحة في اختيارك: <strong>${fmt(pool.length)}</strong> سؤالًا — سيبدأ الاختبار بـ <strong>${fmt(n)}</strong> سؤالًا.`;
    $('#start-quiz').disabled = pool.length === 0;
    $('#quick-quiz').disabled = pool.length === 0;
    $('#quick-hifz').disabled = BANK.filter(q => q.kind === 'verse' || q.kind === 'write').length === 0;
  }

  $('#setup-units').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    const id = Number(cb.dataset.unit);
    if (cb.checked) setupState.units.add(id); else setupState.units.delete(id);
    cb.closest('.setup-unit').classList.toggle('checked', cb.checked);
    updateSetupSummary();
  });
  $('#select-all-units').addEventListener('click', () => { setupState.units = new Set(UNITS.map(u => u.id)); renderSetupUnits(); updateSetupSummary(); });
  $('#clear-all-units').addEventListener('click', () => { setupState.units.clear(); renderSetupUnits(); updateSetupSummary(); });

  $('#count-options').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    setupState.count = b.dataset.count === 'all' ? 'all' : Number(b.dataset.count);
    $$('#count-options button').forEach(x => x.classList.toggle('active', x === b));
    updateSetupSummary();
  });
  $('#kind-options').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    setupState.kind = b.dataset.kind;
    $$('#kind-options button').forEach(x => x.classList.toggle('active', x === b));
    updateSetupSummary();
  });
  $('#source-options').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    setupState.source = b.dataset.source;
    $$('#source-options button').forEach(x => x.classList.toggle('active', x === b));
    updateSetupSummary();
  });
  $('#shuffle-options').addEventListener('change', (e) => { setupState.shuffleOptions = e.target.checked; });
  $('#shuffle-questions').addEventListener('change', (e) => { setupState.shuffleQuestions = e.target.checked; });

  /* =========================================================
     QUIZ ENGINE
     ========================================================= */
  let quiz = null;

  function makeInstance(base) {
    let opts = base.opts.map((text, i) => ({ text, correct: i === base.a }));
    if (base.kind !== 'write' && setupState.shuffleOptions) opts = shuffle(opts);
    return { base, opts, picked: null, revealed: false, correct: null, graded: false, written: '' };
  }

  function startQuizWith(pool, count) {
    if (!pool.length) { toast('لا توجد أسئلة في هذا الاختيار'); return; }
    let chosen = setupState.shuffleQuestions ? shuffle(pool) : pool.slice();
    if (count !== 'all') chosen = chosen.slice(0, count);
    quiz = { items: chosen.map(makeInstance), index: 0, finished: false };
    $('#quiz-setup').classList.add('hidden');
    $('#quiz-result').classList.add('hidden');
    $('#quiz-play').classList.remove('hidden');
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startQuizFromSetup() { startQuizWith(filteredPool(), setupState.count); }
  $('#start-quiz').addEventListener('click', startQuizFromSetup);
  $('#quick-quiz').addEventListener('click', () => { startQuizWith(BANK, 10); });
  $('#quick-hifz').addEventListener('click', () => {
    const pool = BANK.filter(q => q.kind === 'verse' || q.kind === 'write');
    setupState.shuffleQuestions = true;
    startQuizWith(pool, 12);
  });

  const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
  const DIFF_CLASS = { 'سهل': 'easy', 'متوسط': 'mid', 'صعب': 'hard' };
  const SRC_LABEL = { exam: 'سؤال وزاري', extra: 'سؤال إضافي' };
  const KIND_LABEL = { verse: 'أكمل الآية / الحديث', write: 'اكتب الآية / الحديث' };

  function renderQuestion() {
    const item = quiz.items[quiz.index];
    const q = item.base;
    const total = quiz.items.length;
    const isWrite = q.kind === 'write';
    const score = quiz.items.filter(x => x.revealed && x.correct).length;

    $('#play-counter').textContent = `السؤال ${quiz.index + 1} من ${total}`;
    $('#play-score').textContent = `النقاط: ${score}`;
    $('#play-progress-fill').style.width = `${(quiz.index / total) * 100}%`;

    const uc = unitColor(q.u);
    const badges = [
      `<span class="q-badge unit" style="--uc:${uc}">${unitIcon(q.u)} الوحدة ${q.u}: ${esc(unitTitle(q.u))}</span>`,
      `<span class="q-badge">${esc(lessonTitle(q.u, q.l))}</span>`,
      `<span class="q-badge ${DIFF_CLASS[q.diff] || 'mid'}">${esc(q.diff)}</span>`,
      `<span class="q-badge ${q.src === 'exam' ? 'exam' : 'src'}">${esc(SRC_LABEL[q.src] || 'سؤال')}</span>`
    ];
    if (KIND_LABEL[q.kind]) badges.push(`<span class="q-badge kind">${esc(KIND_LABEL[q.kind])}</span>`);
    $('#q-badges').innerHTML = badges.join('');

    const qText = $('#q-text');
    qText.textContent = q.q;
    qText.setAttribute('dir', 'auto');
    qText.classList.toggle('verse-text', q.kind === 'verse');

    const list = $('#options-list');
    if (isWrite) {
      list.innerHTML = '';
      list.classList.add('hidden');
      $('#write-area').classList.remove('hidden');
      const ta = $('#write-input');
      ta.value = '';
      ta.disabled = false;
    } else {
      list.classList.remove('hidden');
      $('#write-area').classList.add('hidden');
      list.innerHTML = item.opts.map((o, i) => `
        <button class="option" data-i="${i}" type="button">
          <span class="opt-letter">${LETTERS[i] || i + 1}</span>
          <span class="opt-text ${q.kind === 'verse' ? 'verse-text' : ''}" dir="auto">${esc(o.text)}</span>
          <span class="opt-mark"></span>
        </button>`).join('');
    }

    const panel = $('#answer-panel');
    panel.classList.add('hidden');
    panel.classList.remove('correct', 'wrong', 'model');
    $('#model-answer').classList.add('hidden');
    $('#model-answer').textContent = '';
    $('#answer-explain').textContent = '';
    const sg = $('#self-grade');
    sg.classList.add('hidden');
    sg.classList.remove('done');
    $$('.sg-btn', sg).forEach(b => b.disabled = false);

    const nextBtn = $('#next-question');
    nextBtn.textContent = isWrite ? 'اعرض النموذج ←' : 'التالي ←';
    nextBtn.disabled = isWrite ? false : true;
    $('#skip-question').classList.toggle('hidden', isWrite);
    $('#skip-question').disabled = isWrite;
    $('#play-hint').textContent = isWrite
      ? 'اكتب إجابتك (اختياري) ثم اضغط «اعرض النموذج» لتقارن إجابتك بالإجابة الكاملة.'
      : 'اختر إجابة ثم اضغط «التالي» لتظهر الإجابة الصحيحة والشرح.';
  }

  $('#options-list').addEventListener('click', (e) => {
    const btn = e.target.closest('.option');
    if (!btn || !quiz) return;
    const item = quiz.items[quiz.index];
    if (item.revealed) return;
    const i = Number(btn.dataset.i);
    item.picked = i;
    $$('#options-list .option').forEach(x => x.classList.toggle('selected', Number(x.dataset.i) === i));
    $('#next-question').disabled = false;
  });

  function revealCurrent() {
    const item = quiz.items[quiz.index];
    if (item.revealed) return;
    item.revealed = true;
    const q = item.base;
    const panel = $('#answer-panel');
    const nextBtn = $('#next-question');
    const total = quiz.items.length;

    if (q.kind === 'write') {
      item.picked = null;
      const ta = $('#write-input');
      item.written = ta.value;
      ta.disabled = true;

      panel.classList.remove('hidden', 'correct', 'wrong');
      panel.classList.add('model');
      $('#answer-head').textContent = '📖 النموذج الكامل للإجابة';
      const model = $('#model-answer');
      model.textContent = q.ans;
      model.classList.remove('hidden');
      $('#answer-explain').textContent = q.ex ? ('ملاحظة: ' + q.ex) : '';
      $('#self-grade').classList.remove('hidden', 'done');
      $$('.sg-btn', $('#self-grade')).forEach(b => b.disabled = false);

      nextBtn.disabled = true;
      nextBtn.textContent = 'السؤال التالي ←';
      $('#play-hint').textContent = 'قارن إجابتك بالنموذج ثم اختر «مطابقة» أو «غير مطابقة».';
      return;
    }

    item.correct = item.picked !== null && item.opts[item.picked] && item.opts[item.picked].correct === true;
    const list = $('#options-list');
    $$('.option', list).forEach((btn, i) => {
      btn.classList.add('locked');
      btn.classList.remove('selected');
      const o = item.opts[i];
      if (o.correct) { btn.classList.add('correct'); btn.querySelector('.opt-mark').textContent = '✓'; }
      else if (i === item.picked) { btn.classList.add('wrong'); btn.querySelector('.opt-mark').textContent = '✕'; }
      else { btn.classList.add('dimmed'); }
    });

    panel.classList.remove('hidden', 'correct', 'wrong', 'model');
    panel.classList.add(item.correct ? 'correct' : 'wrong');
    const correctText = item.opts.find(o => o.correct).text;
    $('#answer-head').innerHTML = item.correct
      ? '✅ إجابة صحيحة! أحسنت.'
      : `❌ إجابة غير صحيحة. الإجابة الصحيحة: <span dir="auto">${esc(correctText)}</span>`;
    $('#answer-explain').textContent = q.ex ? ('الشرح: ' + q.ex) : '';
    $('#answer-explain').setAttribute('dir', 'auto');

    nextBtn.disabled = false;
    nextBtn.textContent = quiz.index === total - 1 ? 'عرض النتيجة 🏁' : 'السؤال التالي ←';
    $('#skip-question').disabled = true;
    $('#play-score').textContent = `النقاط: ${quiz.items.filter(x => x.revealed && x.correct).length}`;
    $('#play-progress-fill').style.width = `${((quiz.index + 1) / total) * 100}%`;
    $('#play-hint').textContent = 'راجع الشرح جيدًا، ثم اضغط «السؤال التالي» للمتابعة.';
  }

  $('#self-grade').addEventListener('click', (e) => {
    const btn = e.target.closest('.sg-btn');
    if (!btn || !quiz) return;
    const item = quiz.items[quiz.index];
    if (!item.revealed || item.base.kind !== 'write' || item.graded) return;
    item.correct = btn.dataset.g === '1';
    item.graded = true;

    const sg = $('#self-grade');
    sg.classList.add('done');
    sg.querySelector('span').textContent = item.correct ? '✓ تم تسجيل الإجابة: مطابقة للنموذج' : '✕ تم تسجيل الإجابة: غير مطابقة للنموذج';
    $$('.sg-btn', sg).forEach(b => b.disabled = true);

    const panel = $('#answer-panel');
    panel.classList.remove('model');
    panel.classList.add(item.correct ? 'correct' : 'wrong');
    $('#answer-head').textContent = item.correct ? '✅ إجابة صحيحة! أحسنت.' : '❌ إجابة غير مطابقة للنموذج. راجع الآية أو الحديث جيدًا.';

    const total = quiz.items.length;
    const nextBtn = $('#next-question');
    nextBtn.disabled = false;
    nextBtn.textContent = quiz.index === total - 1 ? 'عرض النتيجة 🏁' : 'السؤال التالي ←';
    $('#play-score').textContent = `النقاط: ${quiz.items.filter(x => x.revealed && x.correct).length}`;
    $('#play-progress-fill').style.width = `${((quiz.index + 1) / total) * 100}%`;
    $('#play-hint').textContent = 'راجع النموذج جيدًا، ثم اضغط «السؤال التالي» للمتابعة.';
  });

  $('#next-question').addEventListener('click', () => {
    if (!quiz) return;
    const item = quiz.items[quiz.index];
    if (!item.revealed) {
      if (item.base.kind === 'write') { revealCurrent(); return; }
      if (item.picked === null) return;
      revealCurrent();
      return;
    }
    if (item.base.kind === 'write' && !item.graded) return;
    if (quiz.index === quiz.items.length - 1) { finishQuiz(); return; }
    quiz.index++;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  $('#skip-question').addEventListener('click', () => {
    if (!quiz) return;
    const item = quiz.items[quiz.index];
    if (item.revealed) return;
    item.picked = null;
    revealCurrent();
  });

  $('#quit-quiz').addEventListener('click', () => {
    if (confirm('هل تريد إنهاء الاختبار الحالي والعودة إلى الإعداد؟')) {
      quiz = null;
      $('#quiz-play').classList.add('hidden');
      $('#quiz-result').classList.add('hidden');
      $('#quiz-setup').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  function finishQuiz() {
    quiz.finished = true;
    const items = quiz.items;
    const total = items.length;
    const correct = items.filter(x => x.correct).length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const wrong = total - correct;

    $('#quiz-play').classList.add('hidden');
    $('#quiz-result').classList.remove('hidden');

    const ring = $('#result-ring');
    ring.style.setProperty('--p', pct);
    $('#result-percent').textContent = pct + '%';
    $('#res-correct').textContent = correct;
    $('#res-wrong').textContent = wrong;
    $('#res-total').textContent = total;

    let title, subtitle;
    if (pct >= 90) { title = 'ممتاز! أنت جاهز للاختبار 🏆'; subtitle = 'أداء رائع جدًا. حافظ على هذا المستوى وراجع الأخطاء البسيطة فقط.'; }
    else if (pct >= 75) { title = 'أداء قوي جدًا 👏'; subtitle = 'أنت قريب من الإتقان. ركّز على الأسئلة التي أخطأت فيها وأعد المحاولة.'; }
    else if (pct >= 60) { title = 'جيد، وتحتاج مراجعة بسيطة 💪'; subtitle = 'الأساس موجود. راجع الدروس التي أخطأت فيها ثم أعد الاختبار.'; }
    else if (pct >= 40) { title = 'بداية جيدة، لكن تحتاج مزيدًا من الحفظ والمراجعة 📚'; subtitle = 'ركّز على الآيات والأحاديث والأفكار الرئيسة في الوحدات التي ظهرت فيها الأخطاء.'; }
    else { title = 'لا تقلق — الحفظ والمراجعة يصنعان الفرق 🌱'; subtitle = 'ابدأ بحفظ الآيات والأحاديث المقررة، ثم أعد الاختبار.'; }
    $('#result-title').textContent = title;
    $('#result-subtitle').textContent = subtitle;

    const byUnit = {};
    items.forEach(it => {
      const u = it.base.u;
      if (!byUnit[u]) byUnit[u] = { total: 0, correct: 0 };
      byUnit[u].total++;
      if (it.correct) byUnit[u].correct++;
    });
    $('#result-units').innerHTML = Object.keys(byUnit).sort((a, b) => a - b).map(u => {
      const d = byUnit[u];
      const p = Math.round(d.correct / d.total * 100);
      return `<div class="result-unit">
        <div class="result-unit-top"><div>${unitIcon(Number(u))} ${esc(unitTitle(Number(u)))}</div><span>${d.correct}/${d.total} · ${p}%</span></div>
        <div class="progress-bar slim"><div class="progress-fill" style="width:${p}%;background:${unitColor(Number(u))}"></div></div>
      </div>`;
    }).join('');

    const wrongItems = items.filter(it => !it.correct);
    const reviewWrap = $('#result-review');
    if (!wrongItems.length) {
      reviewWrap.innerHTML = `<div class="review-empty">🎉 لا توجد أخطاء! كل الإجابات صحيحة. جرّب اختبارًا أصعب أو انتقل لحفظ المزيد.</div>`;
    } else {
      reviewWrap.innerHTML = wrongItems.map((it, idx) => {
        const q = it.base;
        if (q.kind === 'write') {
          return `<div class="review-item">
            <h4 dir="auto">${idx + 1}) ${esc(q.q)}</h4>
            <div class="rv-ans good">النموذج الكامل:</div>
            <div class="rv-model">${esc(q.ans)}</div>
            ${q.ex ? `<div class="rv-exp" dir="auto">${esc(q.ex)}</div>` : ''}
          </div>`;
        }
        const correctIdx = it.opts.findIndex(o => o.correct);
        const correctText = it.opts[correctIdx].text;
        const pickedText = it.picked === null ? 'لم تختر إجابة (تخطٍّ)' : it.opts[it.picked].text;
        return `<div class="review-item">
          <h4 dir="auto">${idx + 1}) ${esc(q.q)}</h4>
          <div class="rv-ans bad">إجابتك: <span dir="auto">${esc(pickedText)}</span></div>
          <div class="rv-ans good">الإجابة الصحيحة: <span dir="auto">${esc(correctText)}</span></div>
          ${q.ex ? `<div class="rv-exp" dir="auto">${esc(q.ex)}</div>` : ''}
        </div>`;
      }).join('');
    }

    const retryBtn = $('#retry-wrong');
    retryBtn.hidden = wrongItems.length === 0;
    retryBtn.onclick = () => {
      const pool = wrongItems.map(it => it.base);
      quiz = { items: pool.map(makeInstance), index: 0, finished: false };
      $('#quiz-result').classList.add('hidden');
      $('#quiz-play').classList.remove('hidden');
      renderQuestion();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    try {
      const history = JSON.parse(localStorage.getItem(LS_BEST) || '[]');
      history.push({ date: new Date().toISOString(), pct, correct, total });
      localStorage.setItem(LS_BEST, JSON.stringify(history.slice(-10)));
    } catch {}

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('#new-quiz').addEventListener('click', () => {
    quiz = null;
    $('#quiz-result').classList.add('hidden');
    $('#quiz-play').classList.add('hidden');
    $('#quiz-setup').classList.remove('hidden');
    renderSetupUnits();
    updateSetupSummary();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* =========================================================
     FULLSCREEN
     ========================================================= */
  function fsElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }
  function updateFsButton() {
    const btn = $('#fs-toggle');
    if (!btn) return;
    const on = !!fsElement();
    const label = on ? 'خروج من ملء الشاشة' : 'ملء الشاشة';
    $('.fs-icon', btn).textContent = on ? '⤢' : '⛶';
    $('.fs-label', btn).textContent = label;
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }
  function toggleFullscreen() {
    const el = document.documentElement;
    try {
      if (!fsElement()) {
        const req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (!req) { toast('ملء الشاشة غير مدعوم في هذا المتصفح'); return; }
        const p = req.call(el);
        if (p && p.catch) p.catch(() => toast('تعذر تشغيل ملء الشاشة في هذا المتصفح'));
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) {
          const p = exit.call(document);
          if (p && p.catch) p.catch(() => {});
        }
      }
    } catch (e) { toast('تعذر تشغيل ملء الشاشة في هذا المتصفح'); }
  }
  $('#fs-toggle').addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateFsButton);
  document.addEventListener('webkitfullscreenchange', updateFsButton);

  /* =========================================================
     DEVICE VIEW MODE
     ========================================================= */
  function loadMode() {
    try {
      const m = localStorage.getItem(LS_MODE);
      return (m === 'mobile' || m === 'desktop') ? m : null;
    } catch { return null; }
  }
  function saveMode(mode) {
    try { localStorage.setItem(LS_MODE, mode); } catch {}
  }
  function applyMode(mode) {
    document.documentElement.setAttribute('data-view-mode', mode);
    const meta = $('#viewport-meta');
    if (meta) meta.setAttribute('content', mode === 'desktop' ? 'width=1200' : 'width=device-width, initial-scale=1.0');
    const btn = $('#mode-toggle');
    if (btn && MODES[mode]) {
      $('.mode-emoji', btn).textContent = MODES[mode].emoji;
      $('.mode-label', btn).textContent = MODES[mode].label;
      btn.setAttribute('aria-label', 'تغيير طريقة العرض. الحالي: ' + MODES[mode].label);
      btn.title = 'تغيير طريقة العرض. الحالي: ' + MODES[mode].label;
    }
    $$('#device-gate .dg-option').forEach(b => b.classList.toggle('selected', b.dataset.mode === mode));
  }
  function openModeGate() {
    const gate = $('#device-gate');
    gate.classList.remove('hidden');
    document.documentElement.classList.add('gate-open');
    $('#gate-later').classList.toggle('hidden', !loadMode());
    setTimeout(() => {
      const target = gate.querySelector('.dg-option.selected') || gate.querySelector('.dg-option');
      if (target) target.focus();
    }, 40);
  }
  function closeModeGate() {
    if (!loadMode()) return;
    $('#device-gate').classList.add('hidden');
    document.documentElement.classList.remove('gate-open');
  }

  $('#device-gate').addEventListener('click', (e) => {
    const opt = e.target.closest('.dg-option');
    if (opt) {
      const mode = opt.dataset.mode;
      saveMode(mode);
      applyMode(mode);
      closeModeGate();
      toast(mode === 'mobile' ? 'تم ضبط العرض لوضع الجوال 📱' : 'تم ضبط العرض لوضع الكمبيوتر 💻');
      return;
    }
    if (e.target === $('#device-gate')) closeModeGate();
  });
  $('#gate-later').addEventListener('click', closeModeGate);
  $('#mode-toggle').addEventListener('click', openModeGate);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#device-gate').classList.contains('hidden')) closeModeGate();
  });

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    const savedMode = loadMode();
    if (savedMode) applyMode(savedMode); else openModeGate();
    renderSetupUnits();
    updateSetupSummary();
    const count = BANK.length;
    $('#stat-questions').textContent = count;
    updateFsButton();
    console.log('[تربية إسلامية 11] loaded:', UNITS.length, 'units,', count, 'questions | mode:', savedMode || 'first-visit');
  }
  init();
})();
