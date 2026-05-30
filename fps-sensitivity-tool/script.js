var GAME_YAW = {
  valorant:   0.07,
  apex:       0.022,
  cs2:        0.022,
  overwatch2: 0.0066,
  fortnite:   0.5590
};

var GAME_NAMES = {
  valorant:   "Valorant",
  apex:       "Apex Legends",
  cs2:        "CS2",
  overwatch2: "Overwatch 2",
  fortnite:   "Fortnite"
};

// ゲームごとの感度項目名
var GAME_SENS_LABEL = {
  valorant:   ["感度"],
  apex:       ["マウス感度"],
  cs2:        ["感度"],
  overwatch2: ["感度"],
  fortnite:   ["X軸感度", "Y軸感度"]
};

var PRO_DATA = [
  { name: "TenZ",        game: "Valorant",     cm360: 29.0 },
  { name: "Shroud",      game: "Valorant",     cm360: 32.5 },
  { name: "ScreaM",      game: "Valorant",     cm360: 24.8 },
  { name: "Aspas",       game: "Valorant",     cm360: 27.3 },
  { name: "yay",         game: "Valorant",     cm360: 38.1 },
  { name: "Derke",       game: "Valorant",     cm360: 22.4 },
  { name: "nAts",        game: "Valorant",     cm360: 44.2 },
  { name: "cNed",        game: "Valorant",     cm360: 19.8 },
  { name: "Zekken",      game: "Valorant",     cm360: 33.6 },
  { name: "Demon1",      game: "Valorant",     cm360: 25.1 },
  { name: "Verhulst",    game: "Apex Legends", cm360: 30.2 },
  { name: "Genburten",   game: "Apex Legends", cm360: 18.5 },
  { name: "ImperialHal", game: "Apex Legends", cm360: 42.0 },
  { name: "Aceu",        game: "Apex Legends", cm360: 22.7 },
  { name: "Sweetdreams", game: "Apex Legends", cm360: 35.4 },
  { name: "Reps",        game: "Apex Legends", cm360: 28.9 },
  { name: "Dropped",     game: "Apex Legends", cm360: 24.3 },
  { name: "s1mple",      game: "CS2",          cm360: 33.2 },
  { name: "ZywOo",       game: "CS2",          cm360: 50.8 },
  { name: "NiKo",        game: "CS2",          cm360: 38.7 },
  { name: "device",      game: "CS2",          cm360: 55.3 },
  { name: "sh1ro",       game: "CS2",          cm360: 47.1 },
  { name: "electronic",  game: "CS2",          cm360: 29.6 },
  { name: "ropz",        game: "CS2",          cm360: 44.8 },
  { name: "m0NESY",      game: "CS2",          cm360: 31.4 },
  { name: "Fleta",       game: "Overwatch 2",  cm360: 26.5 },
  { name: "Profit",      game: "Overwatch 2",  cm360: 31.0 },
  { name: "Carpe",       game: "Overwatch 2",  cm360: 22.1 },
  { name: "Gesture",     game: "Overwatch 2",  cm360: 48.3 },
  { name: "Smurf",       game: "Overwatch 2",  cm360: 35.7 },
  { name: "Bugha",       game: "Fortnite",     cm360: 27.8 },
  { name: "Mongraal",    game: "Fortnite",     cm360: 15.2 },
  { name: "Benjyfishy",  game: "Fortnite",     cm360: 20.4 },
  { name: "MrSavage",    game: "Fortnite",     cm360: 23.6 },
  { name: "Clix",        game: "Fortnite",     cm360: 18.9 }
];

function calcCm360(game, sensitivity, dpi) {
  return (2.54 * 360) / (dpi * sensitivity * GAME_YAW[game]);
}

function findNearbyPros(cm360) {
  return PRO_DATA
    .map(function(pro) {
      return { name: pro.name, game: pro.game, cm360: pro.cm360, diff: Math.abs(pro.cm360 - cm360) };
    })
    .filter(function(pro) { return pro.diff <= 10; })
    .sort(function(a, b) { return a.diff - b.diff; })
    .slice(0, 8);
}

function loadMemos() {
  try { return JSON.parse(localStorage.getItem("sensMemos") || "[]"); }
  catch(e) { return []; }
}

function saveMemos(memos) {
  localStorage.setItem("sensMemos", JSON.stringify(memos));
}

function renderMemos() {
  var memos    = loadMemos();
  var memoList = document.getElementById("memoList");
  memoList.innerHTML = "";

  if (memos.length === 0) {
    memoList.innerHTML = '<p class="no-memo">保存された感度はありません。<br>変換結果から「感度をメモ帳に保存」で追加できます。</p>';
    return;
  }

  memos.forEach(function(memo, index) {
    var card = document.createElement("div");
    card.className = "memo-card";
    card.innerHTML =
      '<div class="memo-info">' +
        '<span class="memo-title">' + GAME_NAMES[memo.fromGame] + ' → ' + GAME_NAMES[memo.toGame] + '</span>' +
        '<span class="memo-detail">元: ' + memo.sensitivity + ' / DPI: ' + memo.dpi + ' → 変換後: ' + memo.toSens + ' / cm/360: ' + memo.cm360 + 'cm</span>' +
        '<span class="memo-detail" style="color:#555;">' + memo.date + '</span>' +
      '</div>' +
      '<button class="memo-delete" data-index="' + index + '">削除</button>';
    memoList.appendChild(card);
  });

  memoList.querySelectorAll(".memo-delete").forEach(function(btn) {
    btn.addEventListener("click", function() {
      var i     = parseInt(this.getAttribute("data-index"));
      var memos = loadMemos();
      memos.splice(i, 1);
      saveMemos(memos);
      renderMemos();
    });
  });
}

renderMemos();

// ===== 変換結果の感度表示を生成 =====
function buildSensDisplay(toGame, toSens) {
  var labels = GAME_SENS_LABEL[toGame];
  var html   = '<div class="sens-labels">';
  labels.forEach(function(label) {
    html +=
      '<div class="sens-label-row">' +
        '<span class="sens-item-label">' + label + '</span>' +
        '<span class="sens-item-value">' + toSens.toFixed(4) + '</span>' +
      '</div>';
  });
  html += '</div>';
  return html;
}

// ===== プロ一覧の表示を生成 =====
function buildProList(pros, userCm360) {
  if (pros.length === 0) {
    return '<p class="no-pro">±10cm以内に該当するプロ選手が見つかりませんでした。</p>';
  }

  var html = '';
  pros.forEach(function(pro) {
    var diffText  = pro.diff < 0.5 ? "ほぼ同じ" : "差 " + pro.diff.toFixed(1) + "cm";
    var barWidth  = Math.max(0, Math.min(100, 100 - (pro.diff / 10) * 100));
    var matchClass = pro.diff < 1 ? "match-perfect" : pro.diff < 3 ? "match-close" : "match-near";

    html +=
      '<div class="pro-card2">' +
        '<div class="pro-card2-left">' +
          '<span class="pro-name2">' + pro.name + '</span>' +
          '<span class="pro-game2">' + pro.game + '</span>' +
        '</div>' +
        '<div class="pro-card2-center">' +
          '<div class="pro-bar-wrap">' +
            '<div class="pro-bar-fill" style="width:' + barWidth + '%"></div>' +
          '</div>' +
          '<span class="pro-bar-label">一致度</span>' +
        '</div>' +
        '<div class="pro-card2-right">' +
          '<span class="pro-cm2">' + pro.cm360.toFixed(1) + ' cm</span>' +
          '<span class="pro-diff2 ' + matchClass + '">' + diffText + '</span>' +
        '</div>' +
      '</div>';
  });
  return html;
}

// ===== 感度変換 =====
document.getElementById("convertBtn").addEventListener("click", function() {
  var fromGame    = document.getElementById("fromGame").value;
  var toGame      = document.getElementById("toGame").value;
  var sensitivity = parseFloat(document.getElementById("sensitivity").value);
  var dpi         = parseFloat(document.getElementById("dpi").value);

  if (!sensitivity || !dpi || sensitivity <= 0 || dpi <= 0) {
    alert("感度とDPIを正しく入力してください。");
    return;
  }

  var cm360  = calcCm360(fromGame, sensitivity, dpi);
  var toSens = (2.54 * 360) / (dpi * GAME_YAW[toGame] * cm360);

  // 感度表示（ゲームごとの項目名付き）
  document.getElementById("resultSens").innerHTML = buildSensDisplay(toGame, toSens);
  document.getElementById("resultCm").textContent = cm360.toFixed(1) + " cm";

  var pct = Math.min(Math.max((cm360 - 5) / 95, 0), 1);
  document.getElementById("cm360Indicator").style.left = (pct * 100) + "%";

  // プロ一覧
  var pros    = findNearbyPros(cm360);
  document.getElementById("proList").innerHTML = buildProList(pros, cm360);

  // URLに反映
  var params = new URLSearchParams();
  params.set("from", fromGame);
  params.set("to",   toGame);
  params.set("sens", sensitivity);
  params.set("dpi",  dpi);
  history.replaceState(null, "", "?" + params.toString());

  // 保存ボタン用データ
  var saveBtn = document.getElementById("saveBtn");
  saveBtn.setAttribute("data-from",   fromGame);
  saveBtn.setAttribute("data-to",     toGame);
  saveBtn.setAttribute("data-sens",   sensitivity);
  saveBtn.setAttribute("data-dpi",    dpi);
  saveBtn.setAttribute("data-tosens", toSens.toFixed(4));
  saveBtn.setAttribute("data-cm360",  cm360.toFixed(1));

  var resultSection = document.getElementById("resultSection");
  resultSection.style.display = "block";
  resultSection.scrollIntoView({ behavior: "smooth" });
});

// ===== メモ帳に保存 =====
document.getElementById("saveBtn").addEventListener("click", function() {
  var fromGame = this.getAttribute("data-from");
  if (!fromGame) { alert("先に変換を実行してください。"); return; }

  var memos = loadMemos();
  var now   = new Date();
  var date  = now.getFullYear() + "/" + (now.getMonth()+1) + "/" + now.getDate() +
              " " + now.getHours() + ":" + ("0"+now.getMinutes()).slice(-2);

  memos.unshift({
    fromGame:    fromGame,
    toGame:      this.getAttribute("data-to"),
    sensitivity: this.getAttribute("data-sens"),
    dpi:         this.getAttribute("data-dpi"),
    toSens:      this.getAttribute("data-tosens"),
    cm360:       this.getAttribute("data-cm360"),
    date:        date
  });

  saveMemos(memos);
  renderMemos();
  alert("感度をメモ帳に保存しました！");
});

// ===== 共有リンクをコピー =====
document.getElementById("shareBtn").addEventListener("click", function() {
  var url = window.location.href;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(function() {
      var msg = document.getElementById("shareMsg");
      msg.style.display = "block";
      setTimeout(function() { msg.style.display = "none"; }, 3000);
    });
  } else {
    prompt("このURLをコピーしてください:", url);
  }
});

// ===== cm/360 逆引き =====
document.getElementById("reverseBtn").addEventListener("click", function() {
  var cm  = parseFloat(document.getElementById("reverseCm").value);
  var dpi = parseFloat(document.getElementById("reverseDpi").value);

  if (!cm || !dpi || cm <= 0 || dpi <= 0) {
    alert("cm/360とDPIを正しく入力してください。");
    return;
  }

  var reverseList = document.getElementById("reverseList");
  reverseList.innerHTML = "";

  Object.keys(GAME_YAW).forEach(function(game) {
    var sens   = (2.54 * 360) / (dpi * GAME_YAW[game] * cm);
    var labels = GAME_SENS_LABEL[game];
    var card   = document.createElement("div");
    card.className = "reverse-card";

    var labelsHtml = '';
    labels.forEach(function(label) {
      labelsHtml +=
        '<div class="reverse-label-row">' +
          '<span class="reverse-label-name">' + label + '</span>' +
          '<span class="reverse-sens">' + sens.toFixed(4) + '</span>' +
        '</div>';
    });

    card.innerHTML =
      '<span class="reverse-game">' + GAME_NAMES[game] + '</span>' +
      '<div class="reverse-labels">' + labelsHtml + '</div>';

    reverseList.appendChild(card);
  });

  document.getElementById("reverseResult").style.display = "block";
});

// ===== URLパラメータ復元 =====
(function() {
  var params = new URLSearchParams(window.location.search);
  var from = params.get("from");
  var to   = params.get("to");
  var sens = params.get("sens");
  var dpi  = params.get("dpi");

  if (from && to && sens && dpi) {
    var fromSel = document.getElementById("fromGame");
    var toSel   = document.getElementById("toGame");
    if (fromSel) fromSel.value = from;
    if (toSel)   toSel.value   = to;
    document.getElementById("sensitivity").value = sens;
    document.getElementById("dpi").value         = dpi;
    document.getElementById("convertBtn").click();
  }
})();
