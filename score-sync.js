(() => {
  // ★ 請老師將部署好的 Google Apps Script 網頁應用程式網址（結尾為 /exec）貼在下方引號內：
  const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxgQn74c_vg_1dG8Exk49H_aMCASbLjAz4ryWjKF7HEJ34UZw4tqTUDmDiKTYpibfPo/exec';

  const ROSTERS = {
    '323': [
      [1, '史偉力'], [2, '吳亦翔'], [3, '沈義庠'], [4, '施杰漢'],
      [5, '柯盛予'], [6, '洪翊程'], [7, '高為然'], [8, '張予銓'],
      [9, '張以墨'], [10, '張恆'], [11, '陳永勛'], [12, '陳家喆'],
      [13, '黃宥霖'], [14, '黃棕宥'], [15, '楊文耀'], [16, '王子瑜'],
      [17, '王尹希'], [18, '王沛清'], [19, '王宣涵'], [20, '吳奕萱'],
      [21, '李翊瑄'], [22, '林沛瑩'], [23, '施驊真'], [24, '陳祐蓁'],
      [25, '曾云暄'], [26, '黃晞蓁'], [27, '楊宛蓉'], [28, '楊涵晨'],
      [29, '蔡佳恬'], [30, '賴天玥'], [31, '賴宥蓁'], [32, '謝亞澄']
    ],
    '326': [
      [1, '吳品勳'], [2, '李辰銘'], [3, '洪于祐'], [4, '許博祥'],
      [5, '陳易為'], [6, '陳品杰'], [7, '陳銓翰'], [8, '陳楷翰'],
      [9, '黃柏瑋'], [10, '楊凱閔'], [11, '劉紘瑜'], [12, '鄭伊辰'],
      [13, '蕭玹宥'], [14, '蕭博鴻'], [15, '謝文馨'], [16, '藍鈞彥'],
      [17, '朱沁漫'], [18, '吳汶聰'], [20, '洪德崴'], [21, '徐士茜'],
      [22, '張喬涵'], [23, '蕭軒璇'], [24, '郭芷妤'], [25, '陳沂霈'],
      [26, '陳泳彤'], [27, '曾可昀'], [28, '楊宛芹'], [29, '葉品妤'],
      [30, '潘承恩'], [31, '賴姍希'], [32, '蘇琳芸'], [33, '馮彥綾']
    ]
  };

  const STUDENT_KEY = 'fuchun-student-v1';
  let currentStudent = null;
  let lastSentSignature = '';

  function loadStudent() {
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      if (raw) currentStudent = JSON.parse(raw);
    } catch {}
  }

  function saveStudent(stu) {
    currentStudent = stu;
    try { localStorage.setItem(STUDENT_KEY, JSON.stringify(stu)); } catch {}
    updateMastBadge();
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      #student-picker-overlay {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(15, 43, 33, 0.92); backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      #student-picker-overlay[hidden] { display: none; }
      .sp-card {
        width: 100%; max-width: 680px; max-height: 90vh; overflow-y: auto;
        background: #FCF9F2; color: #0F2B21; border-radius: 20px;
        border: 2px solid #D6C29F; padding: 24px; box-shadow: 0 24px 60px rgba(0,0,0,0.45);
      }
      .sp-title { font-size: 1.65rem; font-weight: 800; margin: 0 0 6px; }
      .sp-sub { font-size: 0.95rem; color: #526058; margin: 0 0 18px; }
      .sp-classes { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px; }
      .sp-class-btn {
        padding: 14px; border-radius: 14px; border: 2px solid #D6C29F;
        background: #F6F1E7; font-size: 1.2rem; font-weight: 800; color: #0F2B21; cursor: pointer;
      }
      .sp-class-btn.active { background: #0F2B21; color: #F6F1E7; border-color: #0F2B21; }
      .sp-roster {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
        gap: 8px; max-height: 42vh; overflow-y: auto; padding: 4px; margin-bottom: 18px;
      }
      .sp-stu-btn {
        padding: 10px 8px; border-radius: 10px; border: 1.5px solid #D6C29F;
        background: #fff; color: #0F2B21; font-size: 0.98rem; font-weight: 600;
        cursor: pointer; text-align: left; display: flex; align-items: center; gap: 6px;
      }
      .sp-stu-btn.active { background: #2D6A4F; color: #fff; border-color: #2D6A4F; }
      .sp-stu-no {
        display: inline-block; min-width: 24px; text-align: center;
        background: rgba(15,43,33,0.1); border-radius: 6px; padding: 2px 4px; font-size: 0.85rem;
      }
      .sp-stu-btn.active .sp-stu-no { background: rgba(255,255,255,0.25); }
      .sp-confirm {
        width: 100%; padding: 14px; border-radius: 14px; border: none;
        background: #0F2B21; color: #F6F1E7; font-size: 1.1rem; font-weight: 800; cursor: pointer;
      }
      .sp-confirm:disabled { opacity: 0.4; cursor: not-allowed; }
      .sp-mast-badge {
        display: inline-flex; align-items: center; gap: 8px;
        background: rgba(214,194,159,0.2); border: 1px solid rgba(214,194,159,0.5);
        color: #FCF9F2; padding: 5px 12px; border-radius: 999px; font-size: 0.9rem; font-weight: 700;
      }
      .sp-switch-btn {
        background: #D6C29F; color: #0F2B21; border: none; border-radius: 999px;
        padding: 2px 10px; font-size: 0.8rem; font-weight: 800; cursor: pointer;
      }
      .sp-sync-box {
        margin: 14px 0; padding: 14px 16px; border-radius: 12px;
        border: 1.5px solid #2D6A4F; background: #EAF4EF; color: #0F2B21; font-size: 0.98rem;
      }
      .sp-sync-box.warn { border-color: #A68A5B; background: #FDF6E7; }
      .sp-retry-sync {
        margin-top: 8px; padding: 7px 14px; border-radius: 8px; border: none;
        background: #0F2B21; color: #FCF9F2; font-weight: 700; cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function buildOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'student-picker-overlay';
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="sp-card" role="dialog" aria-modal="true" aria-labelledby="sp-title">
        <h2 class="sp-title" id="sp-title">請先選擇班級與姓名</h2>
        <p class="sp-sub">選定身分後即可開始「與宋元思書」富春江六站評量，交卷時將自動記錄成績。</p>
        <div class="sp-classes">
          <button type="button" class="sp-class-btn" data-sp-class="323">323 班</button>
          <button type="button" class="sp-class-btn" data-sp-class="326">326 班</button>
        </div>
        <div class="sp-roster" id="sp-roster"></div>
        <button type="button" class="sp-confirm" id="sp-confirm" disabled>請先點選班級與自己的姓名</button>
      </div>
    `;
    document.body.appendChild(overlay);

    let selClass = currentStudent?.className || '323';
    let selSeat = currentStudent?.seatNo || null;
    let selName = currentStudent?.studentName || null;

    function renderList() {
      overlay.querySelectorAll('.sp-class-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.spClass === selClass);
      });
      const list = overlay.querySelector('#sp-roster');
      list.innerHTML = (ROSTERS[selClass] || []).map(([no, name]) => `
        <button type="button" class="sp-stu-btn ${selSeat === no && currentStudent?.className === selClass ? 'active' : ''}" data-seat="${no}" data-name="${name}">
          <span class="sp-stu-no">${String(no).padStart(2, '0')}</span>
          <span>${name}</span>
        </button>
      `).join('');
      const confirmBtn = overlay.querySelector('#sp-confirm');
      if (selSeat && selName) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = `確認身分：${selClass} 班 ${String(selSeat).padStart(2, '0')} 號 ${selName}，進入評量`;
      } else {
        confirmBtn.disabled = true;
        confirmBtn.textContent = '請點選自己的座號與姓名';
      }
    }

    overlay.addEventListener('click', e => {
      const cBtn = e.target.closest('[data-sp-class]');
      if (cBtn) {
        selClass = cBtn.dataset.spClass;
        selSeat = null; selName = null;
        renderList();
        return;
      }
      const sBtn = e.target.closest('[data-seat]');
      if (sBtn) {
        selSeat = Number(sBtn.dataset.seat);
        selName = sBtn.dataset.name;
        overlay.querySelectorAll('.sp-stu-btn').forEach(b => b.classList.remove('active'));
        sBtn.classList.add('active');
        const confirmBtn = overlay.querySelector('#sp-confirm');
        confirmBtn.disabled = false;
        confirmBtn.textContent = `確認身分：${selClass} 班 ${String(selSeat).padStart(2, '0')} 號 ${selName}，進入評量`;
        return;
      }
      if (e.target.id === 'sp-confirm' && selSeat && selName) {
        const isSwitching = currentStudent && (currentStudent.className !== selClass || currentStudent.seatNo !== selSeat);
        saveStudent({ className: selClass, seatNo: selSeat, studentName: selName });
        overlay.hidden = true;
        if (isSwitching) {
          // 同一台平板換人作答時，清除上一位同學的作答紀錄並重新載入
          try {
            Object.keys(localStorage).forEach(k => {
              if (k.startsWith('fuchun-reading')) localStorage.removeItem(k);
            });
          } catch {}
          location.reload();
        }
      }
    });

    renderList();
  }

  function updateMastBadge() {
    const controls = document.querySelector('.mast-controls');
    if (!controls) return;
    let badge = document.getElementById('sp-mast-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'sp-mast-badge';
      badge.className = 'sp-mast-badge';
      controls.prepend(badge);
    }
    if (currentStudent) {
      badge.innerHTML = `<span>${currentStudent.className} 班 ${String(currentStudent.seatNo).padStart(2, '0')} 號 ${currentStudent.studentName}</span><button type="button" class="sp-switch-btn" id="sp-switch-btn">切換學生</button>`;
      document.getElementById('sp-switch-btn').addEventListener('click', () => {
        document.getElementById('student-picker-overlay').hidden = false;
      });
    } else {
      badge.innerHTML = `<button type="button" class="sp-switch-btn" id="sp-switch-btn">選擇學生身分</button>`;
      document.getElementById('sp-switch-btn').addEventListener('click', () => {
        document.getElementById('student-picker-overlay').hidden = false;
      });
    }
  }

  function extractResultPayload() {
    const resultsEl = document.querySelector('main section.results');
    if (!resultsEl || !currentStudent) return null;
    const scoreText = resultsEl.querySelector('.score')?.textContent || '';
    const totalMatch = scoreText.match(/(\d+)/);
    const totalScore = totalMatch ? Number(totalMatch[1]) : 0;
    const stressValue = Math.max(0, 100 - totalScore);
    const passed = stressValue <= 40 ? '通過' : '未通過';
    const text = resultsEl.textContent || '';
    const corrMatch = text.match(/答對\s*(\d+)\s*\/\s*(\d+)\s*題/);
    const correctCount = corrMatch ? `${corrMatch[1]}/${corrMatch[2]}` : '';
    const pMatches = [...text.matchAll(/閱讀\s*(\d+)\s*\/\s*45\s*分\s*·\s*[^0-9]*(\d+)\s*\/\s*5\s*分/g)];
    const part1Reading = pMatches[0] ? Number(pMatches[0][1]) : 0;
    const tetrisScore = pMatches[0] ? Number(pMatches[0][2]) : 0;
    const part2Reading = pMatches[1] ? Number(pMatches[1][1]) : 0;
    const pipesScore = pMatches[1] ? Number(pMatches[1][2]) : 0;

    return {
      submittedAt: new Date().toLocaleString('zh-TW', { hour12: false }),
      className: currentStudent.className,
      seatNo: currentStudent.seatNo,
      studentName: currentStudent.studentName,
      totalScore,
      stressValue,
      passed,
      correctCount,
      part1Reading,
      tetrisScore,
      part2Reading,
      pipesScore
    };
  }

  async function sendScoreToSheet(payload, boxEl) {
    if (!APPS_SCRIPT_URL) {
      boxEl.className = 'sp-sync-box warn';
      boxEl.innerHTML = `<strong>學生：${payload.className} 班 ${String(payload.seatNo).padStart(2, '0')} 號 ${payload.studentName}</strong><br>尚未設定 Google Apps Script 網址，目前僅於本機顯示成績。請老師於 <code>score-sync.js</code> 填入部署網址。`;
      return;
    }
    boxEl.className = 'sp-sync-box';
    boxEl.innerHTML = `正在為 <strong>${payload.className} 班 ${String(payload.seatNo).padStart(2, '0')} 號 ${payload.studentName}</strong> 上傳成績至試算表⋯⋯`;
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      boxEl.innerHTML = `✅ 已傳送成績給老師（<strong>${payload.className} 班 ${String(payload.seatNo).padStart(2, '0')} 號 ${payload.studentName}</strong>｜總分 ${payload.totalScore} 分）`;
    } catch {
      boxEl.className = 'sp-sync-box warn';
      boxEl.innerHTML = `⚠️ 成績傳送失敗（請確認平板網路連線）。<br><button type="button" class="sp-retry-sync" id="sp-retry-sync">重新傳送成績</button>`;
      document.getElementById('sp-retry-sync')?.addEventListener('click', () => sendScoreToSheet(payload, boxEl));
    }
  }

  function observeResults() {
    const main = document.querySelector('main');
    if (!main) return;
    const obs = new MutationObserver(() => {
      const resultsEl = main.querySelector('section.results');
      if (!resultsEl || resultsEl.querySelector('#sp-sync-box')) return;
      const payload = extractResultPayload();
      if (!payload) return;
      const box = document.createElement('div');
      box.id = 'sp-sync-box';
      box.className = 'sp-sync-box';
      resultsEl.insertBefore(box, resultsEl.querySelector('.score')?.nextSibling || resultsEl.firstChild);
      const sig = `${payload.className}-${payload.seatNo}-${payload.totalScore}-${payload.correctCount}`;
      if (sig !== lastSentSignature) {
        lastSentSignature = sig;
        void sendScoreToSheet(payload, box);
      } else {
        box.innerHTML = `✅ 本次成績已紀錄（<strong>${payload.className} 班 ${String(payload.seatNo).padStart(2, '0')} 號 ${payload.studentName}</strong>｜總分 ${payload.totalScore} 分）`;
      }
    });
    obs.observe(main, { childList: true, subtree: true });
  }

  function watchPrologueExit() {
    // 當離開起始動畫進入主評量頁時，若尚未選取學生身分，立即跳出選單
    const bodyObs = new MutationObserver(() => {
      if (!document.body.classList.contains('is-opening') && !currentStudent) {
        const overlay = document.getElementById('student-picker-overlay');
        if (overlay) overlay.hidden = false;
      }
    });
    bodyObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // 若載入時本來就已經跳過開場動畫且還沒選學生，也立即顯示
    if (!document.body.classList.contains('is-opening') && !currentStudent) {
      const overlay = document.getElementById('student-picker-overlay');
      if (overlay) overlay.hidden = false;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    loadStudent();
    injectStyles();
    buildOverlay();
    updateMastBadge();
    observeResults();
    watchPrologueExit();
  });
})();
