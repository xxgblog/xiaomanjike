/* 小满即可 · 站点交互 */
(function () {
  'use strict';

  var PREFIX = 'roots:';
  function read(k) { try { return localStorage.getItem(PREFIX + k); } catch (e) { return null; } }
  function write(k, v) {
    try { if (v === null) localStorage.removeItem(PREFIX + k); else localStorage.setItem(PREFIX + k, v); }
    catch (e) { /* 隐私模式下静默失败 */ }
  }
  function $(s, root) { return (root || document).querySelector(s); }
  function $$(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }
  function starText(p) {
    var s = '';
    for (var i = 0; i < 5; i++) s += i < p ? '★' : '☆';
    return s;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 导航 ---------- */
  var menuBtn = $('.menu-btn');
  var nav = $('#siteNav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var page = location.pathname.split('/').pop() || 'index.html';
  $$('#siteNav a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === page || (page === 'index.html' && href === 'index.html')) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });

  /* ---------- 入场动画 ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 锚点定位到折叠模块时自动展开 ---------- */
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target && target.tagName === 'DETAILS') { target.open = true; }
  }

  /* ---------- 持久化勾选项 ---------- */
  $$('input[type="checkbox"][data-key]').forEach(function (box) {
    var key = box.getAttribute('data-key');
    box.checked = read(key) === '1';
    box.addEventListener('change', function () {
      write(key, box.checked ? '1' : null);
      if (box.classList.contains('module-done')) updateLearnProgress();
    });
  });

  /* ---------- 学习路径进度 ---------- */
  function updateLearnProgress() {
    var done = $$('.module-done');
    if (!done.length) return;
    var n = done.filter(function (b) { return b.checked; }).length;
    var pct = Math.round((n / done.length) * 100);
    var fill = $('#learnProgress');
    var text = $('#learnPct');
    var label = $('#learnDone');
    if (fill) fill.style.width = pct + '%';
    if (text) text.textContent = pct + '%';
    if (label) label.textContent = n + ' / ' + done.length + ' 个模块';
  }
  updateLearnProgress();

  /* ---------- 工具页标签 ---------- */
  var toolTabs = $$('.tool-tab');
  toolTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var id = tab.getAttribute('data-panel');
      toolTabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      $$('.tool-panel').forEach(function (p) { p.classList.toggle('active', p.id === id); });
      var panel = document.getElementById(id);
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---------- 分龄清单 ---------- */
  $$('.age-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var age = tab.getAttribute('data-age');
      $$('.age-tab').forEach(function (t) { t.classList.toggle('active', t === tab); });
      $$('.age-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'age-' + age); });
    });
  });

  /* ---------- 养育节奏自评 ---------- */
  var assessForm = $('#assessForm');
  if (assessForm) {
    var DIMENSIONS = [
      { key: 'security', name: '安全感', module: 'm1', tips: '先修“可预测”：固定睡前程序；离开时告诉孩子你去哪里、什么时候回来；哭的时候先抱起。' },
      { key: 'autonomy', name: '自主', module: 'm2', tips: '每天给两个有限选择；设一个孩子够得着的自助区；她想自己来时，多等十秒。' },
      { key: 'emotion', name: '情绪', module: 'm3', tips: '练习“命名—陪伴—再处理”；冲突后主动修复：“刚才我声音太大了，对不起。”' },
      { key: 'boundary', name: '规则', module: 'm2', tips: '规则少而清楚，全家一致；用自然后果代替威胁和贿赂；说到的要做到。' }
    ];
    var QMAP = [
      ['security', 0], ['security', 1], ['security', 2],
      ['autonomy', 0], ['autonomy', 1], ['autonomy', 2],
      ['emotion', 0], ['emotion', 1], ['emotion', 2],
      ['boundary', 0], ['boundary', 1], ['boundary', 2]
    ];

    assessForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var sums = { security: 0, autonomy: 0, emotion: 0, boundary: 0 };
      var counts = { security: 0, autonomy: 0, emotion: 0, boundary: 0 };
      var missing = 0;
      for (var i = 1; i <= 12; i++) {
        var checked = assessForm.querySelector('input[name="q' + i + '"]:checked');
        if (!checked) { missing++; continue; }
        var dim = QMAP[i - 1][0];
        sums[dim] += parseInt(checked.value, 10);
        counts[dim]++;
      }
      if (missing > 0) {
        alert('还有 ' + missing + ' 题没有作答。凭第一感觉选就好，没有标准答案。');
        return;
      }
      var avgs = {};
      DIMENSIONS.forEach(function (d) {
        avgs[d.key] = sums[d.key] / counts[d.key];
      });
      var overall = (avgs.security + avgs.autonomy + avgs.emotion + avgs.boundary) / 4;
      var level = overall >= 4.2 ? '比较稳定' : overall >= 3.2 ? '正在搭建' : overall >= 2.4 ? '有一些缺口' : '先从一件事开始';
      var lowest = DIMENSIONS.slice().sort(function (a, b) { return avgs[a.key] - avgs[b.key]; })[0];
      var result = $('#assessResult');
      if (!result) return;
      var bars = DIMENSIONS.map(function (d) {
        var v = avgs[d.key];
        return '<div class="dim-row"><span>' + d.name + '</span><div class="dim-bar"><span style="width:' +
          (v / 5 * 100) + '%"></span></div><span class="dim-val">' + v.toFixed(1) + '</span></div>';
      }).join('');
      result.innerHTML =
        '<h3>你的家庭养育节奏：' + level + '</h3>' +
        '<div class="level">综合 ' + overall.toFixed(1) + ' / 5 · 这是一面镜子，不是一张成绩单</div>' +
        bars +
        '<div class="tip-box"><b>下一步，只补最短的那块板：' + lowest.name + '。</b><br>' + lowest.tips +
        '<br><a class="link-arrow" href="learn.html#' + lowest.module + '">去对应模块学习 →</a></div>' +
        '<p class="disclaimer">本自评只用于家庭自我反思，不构成心理或教育诊断。若你对孩子的发育、情绪或行为有持续担忧，请咨询儿保或专业人士。</p>';
      result.classList.add('show');
      result.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    var reset = $('#assessReset');
    if (reset) {
      reset.addEventListener('click', function () {
        assessForm.reset();
        var r = $('#assessResult');
        if (r) { r.classList.remove('show'); r.innerHTML = ''; }
      });
    }
  }

  /* ---------- 屏幕自检 ---------- */
  var screenBtn = $('#screenCheckBtn');
  if (screenBtn) {
    screenBtn.addEventListener('click', function () {
      var boxes = $$('input[data-screen]');
      var yes = boxes.filter(function (b) { return b.checked; }).length;
      var msg = yes === 6 ? '家庭屏幕环境已经比较友好。继续保持，并定期回看。'
        : yes >= 4 ? '有 1—2 个缺口。先补上“卧室无屏幕”或“睡前一小时无屏幕”。'
        : yes >= 2 ? '建议先守住三条底线：卧室、餐桌、睡前一小时。'
        : '从最小的一步开始：把卧室里的屏幕拿出去。';
      var out = $('#screenResult');
      out.innerHTML = '<h3>已做到 ' + yes + ' / 6 项</h3><p style="margin:6px 0 0;color:var(--muted);font-size:14px">' + msg + '</p>';
      out.classList.add('show');
    });
  }

  /* ---------- 书单 ---------- */
  var bookBody = $('#bookBody');
  if (bookBody && window.SITE_BOOKS) {
    var BOOKS = window.SITE_BOOKS;
    var state = { stage: 'all', picOnly: false, minPri: 0, q: '' };

    function isRead(b) { return read('read:' + b.n) === '1'; }
    function matches(b) {
      if (state.stage !== 'all' && b.stage !== state.stage) return false;
      if (state.picOnly && b.kind !== '绘本') return false;
      if (b.pri < state.minPri) return false;
      if (state.q) {
        var hay = (b.title + ' ' + b.author + ' ' + b.theme + ' ' + b.kind).toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
      }
      return true;
    }
    function refreshRead() {
      var n = BOOKS.filter(isRead).length;
      var el = $('#readCount');
      if (el) el.textContent = n;
    }
    function renderBooks() {
      var list = BOOKS.filter(matches);
      bookBody.innerHTML = list.map(function (b) {
        return '<tr>' +
          '<td class="mono" style="color:var(--muted);font-size:12px">' + b.n + '</td>' +
          '<td class="stars">' + starText(b.pri) + '</td>' +
          '<td><span class="book-title">《' + esc(b.title) + '》</span>' +
          (b.kind ? '<span class="kind">' + esc(b.kind) + '</span>' : '') + '</td>' +
          '<td>' + esc(b.author) + '</td>' +
          '<td>' + esc(b.theme) + '</td>' +
          '<td><input type="checkbox" class="read-box" data-id="' + b.n + '" aria-label="标记《' + esc(b.title) + '》为已读"' +
          (isRead(b) ? ' checked' : '') + '></td>' +
          '</tr>';
      }).join('');
      var shown = $('#bookShown');
      if (shown) shown.textContent = list.length;
      var empty = $('#bookEmpty');
      if (empty) empty.style.display = list.length ? 'none' : 'block';
      refreshRead();
    }
    bookBody.addEventListener('change', function (e) {
      var el = e.target;
      if (el && el.classList.contains('read-box')) {
        write('read:' + el.getAttribute('data-id'), el.checked ? '1' : null);
        refreshRead();
      }
    });
    var stageBtns = $$('.book-stage');
    stageBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        stageBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        state.stage = btn.getAttribute('data-stage');
        renderBooks();
      });
    });
    var picBtn = $('#bookPic');
    if (picBtn) {
      picBtn.addEventListener('click', function () {
        state.picOnly = !state.picOnly;
        picBtn.classList.toggle('active', state.picOnly);
        picBtn.setAttribute('aria-pressed', state.picOnly ? 'true' : 'false');
        renderBooks();
      });
    }
    var pri = $('#bookPri');
    if (pri) pri.addEventListener('change', function () {
      state.minPri = parseInt(pri.value, 10) || 0;
      renderBooks();
    });
    var search = $('#bookSearch');
    if (search) search.addEventListener('input', function () {
      state.q = search.value.trim();
      renderBooks();
    });
    var reset = $('#readReset');
    if (reset) reset.addEventListener('click', function () {
      if (!confirm('确定清空所有“已读”标记吗？')) return;
      BOOKS.forEach(function (b) { write('read:' + b.n, null); });
      renderBooks();
    });
    renderBooks();
  }

  /* ---------- 90 天方案生成器 ---------- */
  var planForm = $('#planForm');
  if (planForm) {
    var AGE_ACTIONS = {
      '0-2': [
        '及时回应：哭的时候先抱起，再判断是饿了、困了，还是想要陪伴。',
        '每天 15 分钟地板时间，跟着她的兴趣玩，不主导、不打断。',
        '固定睡前程序：洗澡 → 睡衣 → 两本绘本 → 拥抱关灯。',
        '描述式语言：把正在做的事说出来，“妈妈在给你换尿布”。',
        '每天一次户外感官探索：草地、树叶、石头、水。'
      ],
      '2-4': [
        '每天给两个有限选择：“穿蓝色袜子还是红色？”',
        '一件“我自己来”：穿袜、倒水、收玩具，慢一点也让她做。',
        '情绪命名三步：蹲下 → 命名 → 陪伴。',
        '10 分钟可预期等待：用计时器或唱歌，而不是故意不回应。',
        '一次家务合作：摆餐具、擦桌子、把衣服放进篮子。'
      ],
      '4-6': [
        '早晨 3 分钟计划 + 晚上 3 分钟回顾。',
        '一次 20—30 分钟不被打断的深度游戏。',
        '脚手架四问：观察 → 思考 → 计划 → 换方法。',
        '一件跨天完成的事：种豆子、拼图、纸箱城堡。',
        '一次真实家务：整理书包、叠袜子、准备简单早餐。'
      ],
      '6-9': [
        '放学后先休息 20 分钟，再谈作业。',
        '一起列“今晚三件事”，由她决定顺序。',
        '20 分钟亲子共读或各自安静阅读。',
        '一个固定的家务负责区。',
        '睡前 5 分钟：“今天最想记住的一件事是什么？”'
      ],
      '9-12': [
        '让她自己规划一段作业时间，家长只做检查点。',
        '每天 20 分钟运动或户外。',
        '一次平等对话：先听完，再提问。',
        '一件家庭责任：做饭、预算、照顾宠物。',
        '10 分钟自由阅读，不布置读后感。'
      ]
    };
    var CONCERN = {
      emotion: {
        name: '情绪与亲子冲突',
        actions: [
          '建一个“情绪角落”：软垫、纸笔、情绪卡，生气时可以去那里。',
          '冲突后做一次修复：大人先道歉，再一起想下次怎么办。'
        ],
        stop: '停止说“不许哭”“再哭就不要你了”。情绪被接住，行为才可能改变。',
        theme: ['情绪', '愤怒', '伤心', '亲情']
      },
      focus: {
        name: '专注与自主',
        actions: [
          '把玩具减到 5—8 件，书 4—6 本，其余先收起来。',
          '孩子专注时，除非被邀请，不打断、不递水、不纠正。'
        ],
        stop: '停止在孩子投入时“顺便教一下”。保护专注，比多学一个知识点更重要。',
        theme: ['观察', '想象', '细节', '科学']
      },
      social: {
        name: '社交与冲突',
        actions: [
          '创造一次和同伴自由玩耍的机会，成人少干预。',
          '冲突时先问“我们怎么一起解决”，而不是判断谁对谁错。'
        ],
        stop: '停止替孩子解决每一次冲突。她需要在低风险的分歧里练习。',
        theme: ['友谊', '分享', '合作', '社交']
      },
      reading: {
        name: '阅读与语言',
        actions: [
          '固定一个共读时段，哪怕只有 10 分钟。',
          '让她选书，允许重复；读后只问一个“感受题”。'
        ],
        stop: '停止把共读变成识字考试。阅读首先是关系和愉悦。',
        theme: ['语言', '韵律', '阅读', '故事']
      },
      screen: {
        name: '屏幕与感官',
        actions: [
          '卧室、餐桌、睡前一小时无屏幕。',
          '先约定后使用，用计时器让结束有可见依据。'
        ],
        stop: '停止用屏幕换取自己的片刻安静。先准备一个“替代菜单”。',
        theme: ['想象', '自然', '观察', '秩序']
      },
      habit: {
        name: '习惯与作息',
        actions: [
          '把流程画出来贴在墙上：起床、出门、睡前。',
          '用自然后果代替催促，在安全前提下让她体验。'
        ],
        stop: '停止用催促和威胁推动流程。可预测的节奏，比吼叫更有效。',
        theme: ['秩序', '睡前', '习惯', '规则']
      }
    };
    var TIME_N = { '10': 3, '20': 4, '30': 5 };

    planForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var age = $('#planAge').value;
      var concern = $('#planConcern').value;
      var time = $('#planTime').value;
      var ageLabel = { '0-2': '0—2 岁', '2-4': '2—4 岁', '4-6': '4—6 岁', '6-9': '6—9 岁', '9-12': '9—12 岁' }[age];
      var c = CONCERN[concern];
      var n = TIME_N[time] || 4;
      var ageCount = n >= 5 ? 3 : n - 1;
      var actions = AGE_ACTIONS[age].slice(0, ageCount).concat(c.actions.slice(0, n - ageCount));
      actions = actions.filter(function (v, i, arr) { return arr.indexOf(v) === i; });

      var stage = age === '6-9' ? '7-9' : age === '9-12' ? '10-12' : '0-6';
      var pool = window.SITE_BOOKS.filter(function (b) { return b.stage === stage && b.pri >= 4; });
      var themed = pool.filter(function (b) {
        return c.theme.some(function (k) { return b.theme.indexOf(k) > -1; });
      });
      var picks = (themed.length ? themed : pool).sort(function (a, b) { return b.pri - a.pri; }).slice(0, 2);

      var WEEKLY = {
        '0-2': [
          '一次户外感官探索：草地、树叶、石头、水。',
          '一次“藏猫猫”或“东西不见了又出现”的游戏。'
        ],
        '2-4': [
          '一次家务合作：摆餐具、擦桌子、收玩具。',
          '一次情绪复盘：用玩偶把本周的一次冲突演出来。'
        ],
        '4-6': [
          '一次户外或自然活动，成人在场但不主导。',
          '一次 10 分钟家庭会议：感谢、议题、共同决定。'
        ],
        '6-9': [
          '一次共同的家务或运动，不讲学习。',
          '一次 10 分钟家庭会议：感谢、议题、共同决定。'
        ],
        '9-12': [
          '一次由孩子主导的家庭活动或出行计划。',
          '一次 10 分钟家庭会议：感谢、议题、共同决定。'
        ]
      };
      var weekly = WEEKLY[age];
      var booksHtml = picks.map(function (b) {
        return '<div class="plan-book"><span class="stars">' + starText(b.pri) + '</span><span><b>《' + esc(b.title) + '》</b>　' +
          esc(b.author) + '<br><span style="color:var(--muted);font-size:12px">' + esc(b.theme) + '</span></span></div>';
      }).join('');

      var empty = $('#planEmpty');
      if (empty) empty.style.display = 'none';
      var out = $('#planOutput');
      out.innerHTML =
        '<div class="plan-paper">' +
        '<div class="eyebrow">我的 90 天家庭方案</div>' +
        '<h2>' + ageLabel + ' · ' + c.name + '</h2>' +
        '<div class="plan-sub">每天约 ' + time + ' 分钟 · 由你根据孩子的状态调整，不打卡、不追求完美</div>' +
        '<div class="phase-grid">' +
        '<div class="phase"><span class="n">PHASE 01 · 第 1—2 周</span><b>只做一件</b><p>从下面选第一项，连续做 14 天。先建立稳定感，不急着加量。</p></div>' +
        '<div class="phase"><span class="n">PHASE 02 · 第 3—6 周</span><b>加入第二件</b><p>观察孩子的反应。有效的留下，让你更焦虑的先放下。</p></div>' +
        '<div class="phase"><span class="n">PHASE 03 · 第 7—12 周</span><b>形成节奏</b><p>做一次复盘：哪一件已经变成习惯？哪一件其实不适合你们？</p></div>' +
        '</div>' +
        '<div class="plan-section-title">日常做（时间紧就只做前两项）</div>' +
        '<ul class="plan-list">' + actions.map(function (a) {
          return '<li><span class="ck"></span><span>' + esc(a) + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="plan-section-title">每周做</div>' +
        '<ul class="plan-list">' + weekly.map(function (a) {
          return '<li><span class="ck"></span><span>' + esc(a) + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="plan-section-title">先停止一件事</div>' +
        '<div class="stop-box">' + esc(c.stop) + '</div>' +
        '<div class="plan-section-title">搭配两本书</div>' + booksHtml +
        '<div class="plan-actions no-print"><button class="btn btn-primary" type="button" onclick="window.print()">打印这份方案</button>' +
        '<button class="btn btn-secondary" type="button" id="planAgain">重新调整</button></div>' +
        '<p class="disclaimer">本方案是一份通用建议，不替代专业评估。孩子的发展节奏不同，请以她的实际状态为准。</p>' +
        '</div>';
      out.classList.add('show');
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var again = $('#planAgain');
      if (again) again.addEventListener('click', function () {
        out.classList.remove('show');
        if (empty) empty.style.display = '';
        planForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  /* ---------- 打印前展开全部 ---------- */
  var opened = [];
  window.addEventListener('beforeprint', function () {
    opened = $$('details.module:not([open])');
    opened.forEach(function (d) { d.setAttribute('open', ''); });
  });
  window.addEventListener('afterprint', function () {
    opened.forEach(function (d) { d.removeAttribute('open'); });
    opened = [];
  });
})();
