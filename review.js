/* EnglishFull – Xem lại các câu sai của một lần làm bài.
   Dùng chung cho history.html (học viên) và admin.html (quản lý).
   Cách gọi: EFReview.open({ base, token, row, testId, title, score, total, when, who }) */
(function () {
  var CSS =
    '.efrv-ov{position:fixed;inset:0;z-index:200;background:rgba(6,23,51,.62);display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow-y:auto}' +
    '.efrv-box{background:#fff;color:#0b1b3a;width:100%;max-width:780px;border-radius:18px;box-shadow:0 20px 60px rgba(6,23,51,.35);font-family:"Times New Roman",Times,serif;line-height:1.6}' +
    '.efrv-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:18px 22px;border-bottom:1px solid #d9e2f3;position:sticky;top:0;background:#fff;border-radius:18px 18px 0 0;z-index:1}' +
    '.efrv-hd h2{margin:0;font-size:1.25rem;color:#0a2350}' +
    '.efrv-meta{color:#5b6b8c;font-size:.92rem}' +
    '.efrv-x{flex:none;border:0;background:#e4ecfb;color:#0f3170;width:36px;height:36px;border-radius:50%;font-size:1.4rem;line-height:1;cursor:pointer}' +
    '.efrv-x:hover{background:#d3e0f8}' +
    '.efrv-x:focus-visible{outline:3px solid #38bdf8;outline-offset:2px}' +
    '.efrv-body{padding:18px 22px 24px}' +
    '.efrv-state{text-align:center;color:#5b6b8c;padding:30px 10px}' +
    '.efrv-sum{margin:0 0 14px;font-weight:700;color:#0a2350}' +
    '.efrv-q{border:1.5px solid #d9e2f3;border-left:5px solid #dc2626;border-radius:14px;padding:14px 16px;margin-bottom:14px}' +
    '.efrv-qh{display:flex;gap:10px;align-items:flex-start;margin-bottom:8px}' +
    '.efrv-no{flex:none;min-width:34px;height:34px;padding:0 8px;border-radius:99px;background:#0f3170;color:#fff;font-weight:700;display:grid;place-items:center}' +
    '.efrv-qt{font-weight:700;overflow-wrap:anywhere}' +
    '.efrv-topic{display:inline-block;margin-left:8px;padding:1px 10px;border-radius:99px;background:#e4ecfb;color:#0f3170;font-size:.78rem;font-weight:700;vertical-align:middle}' +
    '.efrv-opts{display:grid;gap:6px;margin:8px 0}' +
    '.efrv-o{display:flex;gap:10px;align-items:baseline;padding:7px 12px;border:1.5px solid #d9e2f3;border-radius:10px;background:#fff}' +
    '.efrv-o b{flex:none;width:1.4em}' +
    '.efrv-o em{margin-left:auto;font-style:normal;font-size:.82rem;font-weight:700;white-space:nowrap}' +
    '.efrv-o.ok{border-color:#16a34a;background:#f0fdf4;color:#166534}' +
    '.efrv-o.bad{border-color:#dc2626;background:#fef2f2;color:#b91c1c}' +
    '.efrv-line{margin:6px 0}' +
    '.efrv-line .bad{color:#b91c1c}.efrv-line .ok{color:#166534}' +
    '.efrv-note{color:#5b6b8c;font-size:.9rem;font-style:italic;margin:6px 0}' +
    '.efrv-x2{margin-top:8px;padding:10px 12px;border-radius:10px;background:#f3f7ff;border-left:4px solid #38bdf8}' +
        '.efrv-q.essay{border-left-color:#2563eb}' +
    '.efrv-essay-ans{margin-top:8px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;overflow-wrap:anywhere}' +
    '.efrv-grade{margin-top:16px;padding:16px;border-radius:14px;background:#f3f7ff;border:1.5px solid #bcd0f2}' +
    '.efrv-grade h3{margin:0 0 10px;font-size:1.05rem;color:#0a2350}' +
    '.efrv-grow{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}' +
    '.efrv-grow input{width:110px;padding:8px 10px;border:1.5px solid #bcd0f2;border-radius:10px;font:inherit}' +
    '.efrv-grade textarea{width:100%;box-sizing:border-box;min-height:76px;padding:9px 12px;border:1.5px solid #bcd0f2;border-radius:10px;font:inherit;margin-bottom:10px}' +
    '.efrv-gbtn{background:#0f3170;color:#fff;border:0;border-radius:10px;padding:9px 18px;font:inherit;font-weight:700;cursor:pointer}' +

    '@media (max-width:520px){.efrv-hd,.efrv-body{padding-left:14px;padding-right:14px}.efrv-o{flex-wrap:wrap}}';

    var overlay = null, lastFocus = null, curOpts = null;


  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // Chỉ giữ lại thẻ định dạng cơ bản (đậm, nghiêng, gạch chân...), bỏ mọi thẻ và thuộc tính khác
  function clean(html) {
    var t = document.createElement('template');
    var source = String(html == null ? '' : html).replace(/\r\n?/g, '\n').replace(/\\n|\/n/gi, '\n').replace(/\n/g, '<br>');
    t.innerHTML = source;
    var allowed = { B: 1, I: 1, U: 1, STRONG: 1, EM: 1, BR: 1, SUB: 1, SUP: 1 };
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) return;
        if (ch.nodeType !== 1) { node.removeChild(ch); return; }
        if (!allowed[ch.tagName]) {
          walk(ch);
          while (ch.firstChild) node.insertBefore(ch.firstChild, ch);
          node.removeChild(ch);
          return;
        }
        while (ch.attributes.length) ch.removeAttribute(ch.attributes[0].name);
        walk(ch);
      });
    })(t.content);
    var d = document.createElement('div');
    d.appendChild(t.content);
    return d.innerHTML;
  }

  function optBody(o) { return String(o).replace(/^[A-Za-z]\s*[.)]\s*/, ''); }
  function parseWrong(s) {
    s = String(s == null ? '' : s).trim();
    if (!s || /^(không có|chờ chấm)/i.test(s)) return [];
    return s.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  }


  function addCss() {
    if (document.getElementById('efrv-css')) return;
    var st = document.createElement('style'); st.id = 'efrv-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function close() {
    if (!overlay) return;
    overlay.remove(); overlay = null;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function setBody(h) { var b = document.getElementById('efrvBody'); if (b) b.innerHTML = h; }

    function shell(o) {
    addCss(); close();
    curOpts = o;
    lastFocus = document.activeElement;

    var meta = [o.who, o.when, (o.score != null && o.total != null) ? ('Điểm ' + o.score + '/' + o.total) : '']
      .filter(Boolean).map(esc).join(' · ');
    overlay = document.createElement('div');
    overlay.className = 'efrv-ov';
    overlay.innerHTML =
      '<div class="efrv-box" role="dialog" aria-modal="true" aria-labelledby="efrvT">' +
      '<div class="efrv-hd"><div><h2 id="efrvT">' + esc(o.title || 'Bài làm') + '</h2><div class="efrv-meta">' + meta + '</div></div>' +
      '<button type="button" class="efrv-x" aria-label="Đóng">×</button></div>' +
            '<div class="efrv-body" id="efrvBody"><div class="efrv-state">Đang tải bài làm...</div></div></div>';
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    overlay.querySelector('.efrv-x').onclick = close;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    overlay.querySelector('.efrv-x').focus();
  }

  function renderQuestion(q, ans) {
    var has = Object.prototype.hasOwnProperty.call(ans, String(q.id));
    var ua = has ? String(ans[q.id]) : '';
    var correct = String(q.correctAnswer == null ? '' : q.correctAnswer);
    var h = '<div class="efrv-q"><div class="efrv-qh"><div class="efrv-no">' + q.no + '</div><div class="efrv-qt">' + clean(q.question) +
      (q.topic ? '<span class="efrv-topic">' + esc(q.topic) + '</span>' : '') + '</div></div>';

    if (q.type === 'mc') {
      h += '<div class="efrv-opts">' + (q.options || []).map(function (op) {
        var L = String(op).charAt(0).toUpperCase(), cls = '', tag = '';
        if (L === correct.toUpperCase()) { cls = ' ok'; tag = '✓ Đáp án đúng'; }
        else if (has && ua.toUpperCase() === L) { cls = ' bad'; tag = '✗ Bạn đã chọn'; }
        return '<div class="efrv-o' + cls + '"><b>' + esc(L) + '</b><span>' + clean(optBody(op)) + '</span>' + (tag ? '<em>' + tag + '</em>' : '') + '</div>';
      }).join('') + '</div>';
      if (has && ua.trim() === '') h += '<div class="efrv-line"><span class="bad">Bỏ trống câu này.</span></div>';
    } else {
      if (has) h += '<div class="efrv-line">Đã viết: <b class="bad">' + (ua.trim() ? esc(ua) : '(bỏ trống)') + '</b></div>';
      h += '<div class="efrv-line">Đáp án chuẩn: <b class="ok">' + clean(correct) + '</b></div>';
    }
    if (!has) h += '<div class="efrv-note">Lần làm này chưa lưu lại đáp án đã chọn, chỉ có đáp án đúng.</div>';
    if (q.explanation) h += '<div class="efrv-x2"><b>Phân tích:</b> ' + clean(q.explanation) + '</div>';
    return h + '</div>';
  }

  function render(d, q) {
  if (!d || !d.ok) {
    var m = 'Không tải được chi tiết bài làm.';
    if (d && d.error === 'auth') m = 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại rồi thử lại.';
    else if (d && d.error === 'forbidden') m = 'Bạn không có quyền xem bài làm này.';
    else if (d && d.error === 'stale') m = 'Dữ liệu bài làm này đã thay đổi nên không xem được chi tiết.';
    else if (d && d.error === 'notfound') m = 'Không tìm thấy bài làm này.';
    return setBody('<div class="efrv-state">' + esc(m) + '</div>');
  }
  if (!q || !q.success) {
    return setBody('<div class="efrv-state">Không tải được đề gốc: ' + esc((q && q.message) || 'lỗi không rõ') + '</div>');
  }

  var wrong = parseWrong(d.wrong), ans = d.ans || {};
  var h = ''; // 🔹 Đã khởi tạo biến h ở đây

    // 1. Khung Cảnh báo Giám sát (Hiện ở trên cùng nếu có vi phạm)
  var exitCount = ans._exits ? Number(ans._exits.count) : 0;
  if (!isFinite(exitCount)) exitCount = 0;

  if (exitCount > 0) {
    var exitLogs = Array.isArray(ans._exits.logs) ? ans._exits.logs : [];
    h += '<div style="background:#fff1f2; border:1px solid #fecdd3; color:#9f1239; padding:12px 16px; border-radius:10px; margin-bottom:16px; font-size:0.9rem;">' +
         '<div style="font-weight:bold; font-size:1rem; margin-bottom:4px;">🚨 CẢNH BÁO GIÁM SÁT: Học sinh đã rời khỏi màn hình ' + exitCount + ' lần!</div>' +
         '<div><b>Các thời điểm thoát:</b> ' + exitLogs.map(esc).join(' | ') + '</div>' +
         '</div>';
  }


      var isManager = !!(curOpts && (curOpts.isManager || /(?:^|\/)admin\.html(?:$|\?|#)/i.test(location.pathname)));
  var essayTypes = { essay: 1, writing: 1, speaking: 1, long_answer: 1 };
  var map = {}, essayItems = [];

  (q.data || []).forEach(function (it, i) {
    it.no = i + 1;
    map[String(it.id)] = it;
    if (essayTypes[String(it.type || '').trim().toLowerCase()]) essayItems.push(it);
  });

  // 2. Danh sách câu sai (phần tự động)
  if (!wrong.length) {
    if (d.manualPending) {
      h += '<div class="efrv-state">Bài tự luận đang chờ chấm.</div>';
    } else if (!essayItems.length) {
      h += '<div class="efrv-state">Lần làm này không có câu sai. 🎉</div>';
    }
  } else {
    var items = [], gone = 0;
    wrong.forEach(function (id) { if (map[id]) items.push(map[id]); else gone++; });

    h += '<p class="efrv-sum">' + wrong.length + ' câu sai</p>';
    items.forEach(function (it) { h += renderQuestion(it, ans); });
    if (gone) h += '<div class="efrv-note">' + gone + ' câu sai không còn trong ngân hàng câu hỏi (đề đã được chỉnh sửa).</div>';
  }

  // 3. Phần bài tự luận & khung chấm điểm (hiện cả khi không có câu sai)
  if (essayItems.length || d.manualPending || (d.essayScore !== 'chưa có' && d.essayScore != null) || d.comment) {
    if (essayItems.length) {
      h += '<p class="efrv-sum">Phần tự luận (' + essayItems.length + ' câu)</p>';
      essayItems.forEach(function (it) {
        var has = Object.prototype.hasOwnProperty.call(ans, String(it.id));
        var ua = has ? String(ans[it.id]) : '';
        var uaHtml = ua.trim() ? esc(ua).replace(/\r\n?/g, '\n').replace(/\n/g, '<br>') : '<span class="efrv-note">(bỏ trống)</span>';
        h += '<div class="efrv-q essay"><div class="efrv-qh"><div class="efrv-no">' + it.no + '</div><div class="efrv-qt">' + clean(it.question) +
             (it.topic ? '<span class="efrv-topic">' + esc(it.topic) + '</span>' : '') + '</div></div>' +
             '<div class="efrv-essay-ans"><b>Bài viết của học viên:</b><div style="margin-top:4px">' + uaHtml + '</div></div>' +
             (it.explanation ? '<div class="efrv-x2"><b>Gợi ý:</b> ' + clean(it.explanation) + '</div>' : '') + '</div>';
      });
    }

    if (isManager) {
      var initScore = (d.essayScore !== 'chưa có' && d.essayScore != null && isFinite(Number(d.essayScore))) ? String(d.essayScore) : '';
      h += '<div class="efrv-grade"><h3>Chấm điểm phần tự luận</h3>' +
           '<div class="efrv-grow"><label for="efrvScore"><b>Điểm tự luận (0–10):</b></label>' +
           '<input id="efrvScore" type="number" min="0" max="10" step="0.25" value="' + esc(initScore) + '"></div>' +
           '<textarea id="efrvComment" placeholder="Nhận xét bài làm...">' + esc(d.comment || '') + '</textarea>' +
           '<button type="button" class="efrv-gbtn" id="efrvSaveGrade">Lưu điểm</button>' +
           '<span id="efrvGradeMsg" style="margin-left:10px;font-weight:700"></span></div>';
    } else {
      h += '<div class="efrv-grade"><h3>Kết quả chấm tự luận</h3>';
      if (d.manualPending) {
        h += '<div class="efrv-note">Bài tự luận đang chờ chấm.</div>';
      } else {
        h += '<div><b>Điểm tự luận:</b> ' + esc(d.essayScore != null ? d.essayScore : 'chưa có') + (d.essayScore !== 'chưa có' && d.essayScore != null ? '/10' : '') + '</div>';
        if (d.comment) h += '<div style="margin-top:6px"><b>Nhận xét:</b><div>' + esc(d.comment).replace(/\r\n?/g, '\n').replace(/\n/g, '<br>') + '</div></div>';
      }
      h += '</div>';
    }
  }

  setBody(h);

  var saveBtn = document.getElementById('efrvSaveGrade');
    if (saveBtn) {
    saveBtn.onclick = function () {
      var raw = document.getElementById('efrvScore').value.trim();
      var comment = document.getElementById('efrvComment').value;
      var msgEl = document.getElementById('efrvGradeMsg');
      function say(color, text) { msgEl.style.color = color; msgEl.textContent = text; }

      if (raw === '') { say('#dc2626', 'Chưa nhập điểm.'); return; }   // ô trống không được tính là 0
      var num = Number(raw);
      if (!isFinite(num) || num < 0 || num > 10) { say('#dc2626', 'Điểm phải từ 0 đến 10.'); return; }

      var opts = curOpts;   // giữ đúng bài đang chấm, kể cả khi cửa sổ bị đóng và mở bài khác
      saveBtn.disabled = true;
      say('#5b6b8c', 'Đang lưu...');

      fetch(opts.base, {
        method: 'POST',
        body: JSON.stringify({ action: 'result.grade', token: opts.token, row: opts.row, id: opts.testId, t: opts.t || '', essayScore: num, comment: comment })
      })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        saveBtn.disabled = false;
        if (res && res.ok) {
          say('#16a34a', 'Đã lưu điểm!');
          if (typeof opts.onSaved === 'function') opts.onSaved();
        } else {
          say('#dc2626', (res && res.message) || 'Lưu thất bại.');
        }
      })
      .catch(function () { saveBtn.disabled = false; say('#dc2626', 'Lỗi kết nối.'); });
    };
  }

}

  function open(o) {
    shell(o);
    var detail = fetch(o.base, { method: 'POST', body: JSON.stringify({ action: 'attemptDetail', token: o.token, row: o.row, id: o.testId }) })
      .then(function (r) { return r.json(); });
    var quiz = fetch(o.base + '?api=quiz&id=' + encodeURIComponent(o.testId))
      .then(function (r) { return r.json(); })
      .then(function (q) {
        if (q && q.success) return q;
        return fetch(o.base + '?api=exam&id=' + encodeURIComponent(o.testId)).then(function (r) { return r.json(); }).then(function (x) {
          if (!x || !x.success || !x.exam) return q;
          return { success: true, data: x.exam.questions || [] };
        });
      });
    Promise.all([detail, quiz]).then(function (res) { render(res[0], res[1]); })
      .catch(function () { setBody('<div class="efrv-state">Không tải được dữ liệu. Kiểm tra kết nối rồi thử lại.</div>'); });
  }

  window.EFReview = { open: open, close: close };
})();
