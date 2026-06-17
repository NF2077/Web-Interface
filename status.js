let questTimerInterval;
let isQuestOpen = true; 
let isHistoryOpen = false;
let clickCounter = 0;
let resetTimer;
let expandedSkills = {}; // Status expand/collapse sub-skill, reset setiap reload

// =========================================
// DATA MANAGEMENT & SYNC
// =========================================
function saveData() {
  localStorage.setItem('systemData', JSON.stringify({ characterData, questData }));
}

function loadData() {
  const saved = localStorage.getItem('systemData');
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed.characterData) {
      // Simpan referensi skills default (dari data.js) sebelum di-overwrite
      const defaultSkills = JSON.parse(JSON.stringify(characterData.skills));
      Object.assign(characterData, parsed.characterData);
      if (!characterData.history) characterData.history = [];
      if (!Array.isArray(characterData.activeSkills)) characterData.activeSkills = [];

      // Merge subSkills baru dari data.js ke save lama yang belum punya field ini
      if (Array.isArray(characterData.skills)) {
        characterData.skills.forEach(savedSkill => {
          const defSkill = defaultSkills.find(d => d.name === savedSkill.name);
          if (defSkill && Array.isArray(defSkill.subSkills)) {
            if (!Array.isArray(savedSkill.subSkills)) {
              savedSkill.subSkills = JSON.parse(JSON.stringify(defSkill.subSkills));
            } else {
              // Tambahkan sub-skill baru yang belum ada di save lama
              defSkill.subSkills.forEach(defSub => {
                if (!savedSkill.subSkills.find(s => s.name === defSub.name)) {
                  savedSkill.subSkills.push(JSON.parse(JSON.stringify(defSub)));
                }
              });
            }
          }
        });
      }
    }
    if (parsed.questData) {
      Object.assign(questData, parsed.questData);
      
      if (questData.tasks) {
        questData.tasks.forEach(t => {
          if (t.baseTarget === undefined || isNaN(t.baseTarget)) {
            t.baseTarget = (t.name === "Run") ? 10 : 100;
          }
          if (isNaN(t.target)) t.target = t.baseTarget;
        });
      }
    }
    checkDailyRollover();
  } else {
    questData.lastActiveDate = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });
    saveData();
  }
}

function checkDailyRollover() {
  const todayStr = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });
  
  if (!questData.lastActiveDate) {
    questData.lastActiveDate = todayStr;
    saveData();
    return;
  }

  if (questData.lastActiveDate !== todayStr) {
    if (!questData.completed && !questData.penaltyActive) {
      questData.penaltyActive = true;
      questData.completed = false;
      questData.tasks.forEach(t => {
        t.current = 0;
        t.target = Math.round(t.baseTarget * 1.5);
      });
      if (characterData.statPoints > 0) characterData.statPoints -= 1;
      characterData.history.push({ date: questData.lastActiveDate, status: "PENALTY" });
    } else if (questData.completed) {
      restoreQuestTargets();
      questData.completed = false;
    } else if (questData.penaltyActive) {
      questData.tasks.forEach(t => t.current = 0);
      characterData.history.push({ date: questData.lastActiveDate, status: "PENALTY" });
    }

    questData.lastActiveDate = todayStr;
    saveData();
  }
}

// =========================================
// UI RENDERING
// =========================================
function evaluateTitle() {
  const str = characterData.stats.find(s => s.id === 'str').value;
  const agi = characterData.stats.find(s => s.id === 'agi').value;
  const level = characterData.level;

  if (level >= 10) characterData.title = "ONE WHO SURVIVED DEATH";
  else if (str >= 25) characterData.title = "IRON-FISTED WARRIOR";
  else if (agi >= 25) characterData.title = "SHADOW WALKER";
  else if (level >= 5) characterData.title = "REBORN HUNTER";
  else characterData.title = "THE NEOPHYTE";
}

function renderSystemInterface() {
  evaluateTitle();
  const targetDays = (2 * characterData.level) - 1;
  
  document.getElementById('char-name').innerText = characterData.name;
  document.getElementById('char-job').innerText = characterData.job;
  document.getElementById('char-title').innerText = `[ TITLE: ${characterData.title} ]`;
  document.getElementById('char-level').innerText = `LV. ${characterData.level}`;
  document.getElementById('points-display').innerText = `STAT POINTS: ${characterData.statPoints}`;
  document.getElementById('level-progress-text').innerText = `Training: ${characterData.daysCompleted} / ${targetDays} Hari`;
  document.getElementById('level-progress-bar').style.width = `${Math.min((characterData.daysCompleted / targetDays) * 100, 100)}%`;

  const profileImg = document.querySelector('.image-box img');
  if (profileImg && characterData.profileImage) {
    profileImg.src = characterData.profileImage;
  }

  if (questData.penaltyActive) {
    document.body.classList.add('penalty-theme');
    document.getElementById('quest-header-title').innerText = "PENALTY QUEST: SURVIVAL";
  } else {
    document.body.classList.remove('penalty-theme');
    document.getElementById('quest-header-title').innerText = "DAILY TRAINING";
  }

  document.getElementById('stats-container').innerHTML = characterData.stats.map(s => `
    <div class="stat-row">
      <div class="stat-info">
        <span class="stat-label">${s.label}</span>
        <span class="stat-value">${s.value}</span>
      </div>
      <button class="btn-add-stat" onclick="allocateStat('${s.id}')">+</button>
    </div>
  `).join('');

  document.getElementById('skills-container').innerHTML = characterData.skills.map((s, index) => {
    const progressPercent = (s.level / 10) * 100;
    const hasSub = Array.isArray(s.subSkills) && s.subSkills.length > 0;
    const isExpanded = !!expandedSkills[index];
    const isActive = characterData.activeSkills.some(a => a.skillIndex === index && a.subIndex === null);

    const mainRow = `
      <div class="skill-horizontal-row ${isActive ? 'skill-active-traced' : ''}" onclick="handleSkillRowClick(event, ${index}, null)">
        <div class="skill-name-clickable" onclick="event.stopPropagation(); openSkillModal(${index})">[ ${s.name} ]</div>
        <div class="skill-progress-wrapper ${hasSub ? 'has-sub' : ''}" ${hasSub ? `onclick="event.stopPropagation(); toggleSubSkills(${index})"` : ''}>
          ${hasSub ? `<span class="skill-expand-icon">${isExpanded ? '▼' : '▶'}</span>` : ''}
          <div class="skill-mini-bar-bg">
            <div class="skill-mini-bar-fill" style="width: ${progressPercent}%"></div>
          </div>
          <span class="skill-level-counter">${s.level}/10</span>
        </div>
        <div class="skill-action-wrapper" onclick="event.stopPropagation()">
          ${s.level >= 10 ? `<span class="skill-mastery-text">MASTERY</span>` : `<button class="btn-upgrade-skill" onclick="upgradeSkill(${index})">UPGRADE</button>`}
        </div>
      </div>
    `;

    let subRows = '';
    if (hasSub && isExpanded) {
      subRows = `
        <div class="skill-subtree">
          ${s.subSkills.map((sub, subIndex) => {
            const subProgress = (sub.level / 10) * 100;
            const isSubActive = characterData.activeSkills.some(a => a.skillIndex === index && a.subIndex === subIndex);
            return `
              <div class="skill-horizontal-row derived-skill ${isSubActive ? 'skill-active-traced' : ''}" onclick="handleSkillRowClick(event, ${index}, ${subIndex})">
                <div class="skill-name-clickable" onclick="event.stopPropagation(); openSubSkillModal(${index}, ${subIndex})">[ ${sub.name} ]</div>
                <div class="skill-progress-wrapper">
                  <div class="skill-mini-bar-bg">
                    <div class="skill-mini-bar-fill" style="width: ${subProgress}%"></div>
                  </div>
                  <span class="skill-level-counter">${sub.level}/10</span>
                </div>
                <div class="skill-action-wrapper" onclick="event.stopPropagation()">
                  ${sub.level >= 10 ? `<span class="skill-mastery-text">MASTERY</span>` : `<button class="btn-upgrade-skill" onclick="upgradeSubSkill(${index}, ${subIndex})">UPGRADE</button>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    return mainRow + subRows;
  }).join('');
  
  renderQuest();
  updateDailyProgressBar(); 
  renderHistory();
  renderActiveSkills();
}

function renderQuest() {
  const container = document.getElementById('quest-container');
  if (isQuestOpen) container.classList.remove('quest-content-hidden');
  else container.classList.add('quest-content-hidden');

  container.innerHTML = questData.tasks.map((t, i) => {
    const isDone = t.current >= t.target;
    const progress = Math.min((t.current / t.target) * 100, 100);
    return `
      <div class="quest-row ${isDone ? 'done' : ''}">
        <div class="quest-row-progress" style="width: ${progress}%"></div>
        <div class="quest-info">
          <span class="quest-name">${t.name}</span>
          <span class="quest-progress">${t.current}/${t.target} ${t.unit}</span>
        </div>
        ${!isDone ? `<button class="btn-add-stat" onclick="incrementTask(${i})">+</button>` : `<span class="verified-text">COMPLETED</span>`}
      </div>
    `;
  }).join('');
}

function renderHistory() {
  const container = document.getElementById('history-container');
  
  if (isHistoryOpen) container.classList.remove('history-content-hidden');
  else container.classList.add('history-content-hidden');

  if (!characterData.history || characterData.history.length === 0) {
    container.innerHTML = `<div class="history-item text-center" style="grid-column: 1/-1;">TIDAK ADA REKORD LOGS</div>`;
    return;
  }
  
  const displayLogs = characterData.history.slice(-4).reverse();
  container.innerHTML = displayLogs.map(log => `
    <div class="history-item ${log.status.toLowerCase()}">
      <span>${log.date}</span>
      <span class="log-status-tag">${log.status}</span>
    </div>
  `).join('');
}

function updateDailyProgressBar() {
  const totalTasks = questData.tasks.length;
  const totalProgress = questData.tasks.reduce((acc, task) => acc + (task.current / task.target), 0);
  const percentage = (totalProgress / totalTasks) * 100;
  const bar = document.getElementById('quest-total-progress');
  if (bar) bar.style.width = `${percentage}%`;
}

// =========================================
// GAME LOGIC & ACTIONS
// =========================================
function incrementTask(i) {
  if (questData.tasks[i].current < questData.tasks[i].target) {
    questData.tasks[i].current += 1;
    saveData();
    playInterfaceSound(2.0);
    
    if (questData.tasks.every(t => t.current >= t.target) && !questData.completed) {
      completeCurrentQuest();
    }
    renderSystemInterface();
  }
}

function completeCurrentQuest() {
  questData.completed = true;
  const todayStr = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });

  if (questData.penaltyActive) {
    questData.penaltyActive = false;
    restoreQuestTargets();
    characterData.daysCompleted += 1; 
    characterData.history.push({ date: todayStr, status: "SURVIVED" });
    
    if (characterData.daysCompleted >= (2 * characterData.level) - 1) triggerLevelUp();
    else triggerNotification("PENALTY SURVIVED & REDEEMED", "Anda berhasil bertahan hidup dari Zona Penalti! 'Utang' latihan kemarin lunas dan progres dicatat.");
  } else {
    characterData.statPoints += 3;
    characterData.daysCompleted += 1;
    characterData.history.push({ date: todayStr, status: "CLEAR" });
    
    if (characterData.daysCompleted >= (2 * characterData.level) - 1) triggerLevelUp();
    else triggerNotification("DAILY TRAINING CLEAR", "Latihan hari ini tuntas. Kemajuan dicatat. +3 Stat Points.");
  }
  questData.lastActiveDate = todayStr;
  saveData();
}

function activatePenaltyZone() {
  questData.penaltyActive = true;
  questData.completed = false;
  
  questData.tasks.forEach(t => {
    t.current = 0;
    t.target = Math.round(t.baseTarget * 1.5);
  });

  if (characterData.statPoints > 0) characterData.statPoints -= 1;

  const todayStr = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });
  characterData.history.push({ date: todayStr, status: "PENALTY" });
  
  questData.lastActiveDate = todayStr;
  saveData();
  renderSystemInterface();
  triggerNotification("PENALTY ZONE ACTIVATED", "Misi gagal diselesaikan tepat waktu. Target latihan ditingkatkan 1.5x lipat!");
}

function restoreQuestTargets() {
  questData.tasks.forEach(t => {
    t.current = 0;
    t.target = t.baseTarget;
  });
}

function triggerLevelUp() {
  characterData.level += 1;
  characterData.daysCompleted = 0;
  characterData.stats.forEach(s => s.value += 1);
  saveData();

  if (typeof Howl !== 'undefined') {
    new Howl({ src: ['https://jackrugile.com/sounds/misc/lock-online-1.mp3'], volume: 0.7, rate: 0.7 }).play();
  }

  const overlay = document.getElementById('awakening-overlay');
  overlay.classList.add('flash-active');
  setTimeout(() => overlay.classList.remove('flash-active'), 1000);

  triggerNotification("SYSTEM AWAKENING: LEVEL UP!", `Status Anda telah diperbarui ke Tingkat Tinggi. Level saat ini: ${characterData.level}. Semua status +1.`);
}

function startQuestTimer() {
  clearInterval(questTimerInterval);
  questTimerInterval = setInterval(() => {
    const now = new Date();
    const midnight = new Date(); midnight.setHours(24, 0, 0, 0); 
    const diff = midnight - now;
    
    if (diff <= 0) {
      if (!questData.completed && !questData.penaltyActive) activatePenaltyZone();
      else {
        restoreQuestTargets();
        questData.completed = false;
        questData.lastActiveDate = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });
        saveData();
        renderSystemInterface();
      }
      return;
    }
    document.getElementById('quest-timer').innerText = new Date(diff).toISOString().substr(11, 8);
  }, 1000);
}

function upgradeSkill(index) {
  if (characterData.skills[index].level < 10) {
    characterData.skills[index].level += 1;
    saveData();
    playInterfaceSound(2.0);
    renderSystemInterface();
  }
}

function upgradeSubSkill(skillIndex, subIndex) {
  const sub = characterData.skills[skillIndex].subSkills[subIndex];
  if (sub.level < 10) {
    sub.level += 1;
    saveData();
    playInterfaceSound(2.0);
    renderSystemInterface();
  }
}

function allocateStat(id) {
  if (characterData.statPoints > 0) {
    characterData.stats.find(s => s.id === id).value += 1;
    characterData.statPoints -= 1;
    saveData();
    renderSystemInterface();
  }
}

function playInterfaceSound(rateSpeed) {
  if (typeof Howl !== 'undefined') {
    new Howl({ src: ['https://jackrugile.com/sounds/misc/lock-button-1.mp3'], volume: 0.15, rate: rateSpeed }).play();
  }
}

// =========================================
// MODALS & TOGGLES
// =========================================
// =========================================
// ACTIVE SKILL TRACER
// =========================================
let lastClickTime = {};
const DOUBLE_CLICK_THRESHOLD = 400; // ms

function handleSkillRowClick(event, skillIndex, subIndex) {
  const key = `${skillIndex}-${subIndex}`;
  const now = Date.now();
  const existing = characterData.activeSkills.findIndex(
    a => a.skillIndex === skillIndex && a.subIndex === subIndex
  );

  if (existing !== -1) {
    // Sudah aktif — cek double click untuk deactivate
    if (lastClickTime[key] && (now - lastClickTime[key]) < DOUBLE_CLICK_THRESHOLD) {
      // Double click: batalkan aktif
      characterData.activeSkills.splice(existing, 1);
      saveData();
      playInterfaceSound(1.5);
      renderSystemInterface();
      lastClickTime[key] = 0;
      return;
    }
  } else {
    // Belum aktif — single click: aktifkan
    const skillName = subIndex !== null
      ? characterData.skills[skillIndex].subSkills[subIndex].name
      : characterData.skills[skillIndex].name;
    characterData.activeSkills.push({ skillIndex, subIndex });
    saveData();
    playInterfaceSound(2.5);
    renderSystemInterface();
  }

  lastClickTime[key] = now;
}

function renderActiveSkills() {
  const container = document.getElementById('active-skills-container');
  const countEl = document.getElementById('active-skill-count');
  if (!container) return;

  const active = characterData.activeSkills;
  countEl.innerText = active.length > 0 ? `[${active.length}]` : '';

  if (active.length === 0) {
    container.innerHTML = `<p class="no-active-skill-msg">// No skill active &mdash; click the skill row to activate</p>`;
    return;
  }

  container.innerHTML = active.map((a, i) => {
    const skill = characterData.skills[a.skillIndex];
    if (!skill) return '';
    const isSubSkill = a.subIndex !== null && a.subIndex !== undefined;
    const name = isSubSkill ? skill.subSkills[a.subIndex].name : skill.name;
    const parentLabel = isSubSkill ? `<span class="active-skill-parent">${skill.name}</span>` : '';
    const lvl = isSubSkill ? skill.subSkills[a.subIndex].level : skill.level;

    return `
      <div class="active-skill-tag" ondblclick="handleSkillRowClick(event, ${a.skillIndex}, ${a.subIndex})">
        <div class="active-skill-info">
          ${parentLabel}
          <span class="active-skill-name">[ ${name} ]</span>
        </div>
        <div class="active-skill-right">
          <span class="active-skill-lv">LV.${lvl}</span>
          <button class="active-skill-remove" onclick="event.stopPropagation(); removeActiveSkill(${i})" title="Deactivate">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

function removeActiveSkill(index) {
  characterData.activeSkills.splice(index, 1);
  saveData();
  playInterfaceSound(1.5);
  renderSystemInterface();
}

function toggleQuest() { isQuestOpen = !isQuestOpen; renderQuest(); }
function toggleHistory() { isHistoryOpen = !isHistoryOpen; renderHistory(); }

function toggleSubSkills(index) {
  expandedSkills[index] = !expandedSkills[index];
  playInterfaceSound(2.5);
  renderSystemInterface();
}

function openSubSkillModal(skillIndex, subIndex) {
  const sub = characterData.skills[skillIndex].subSkills[subIndex];
  document.getElementById('modal-skill-name').innerText = sub.name;
  document.getElementById('modal-skill-desc').innerText = sub.desc;
  document.getElementById('skill-modal').style.display = 'flex';
}

function openSkillModal(index) {
  const skill = characterData.skills[index];
  document.getElementById('modal-skill-name').innerText = skill.name;
  document.getElementById('modal-skill-desc').innerText = skill.desc;
  document.getElementById('skill-modal').style.display = 'flex';
}
function closeSkillModal() { document.getElementById('skill-modal').style.display = 'none'; }

function triggerNotification(t, m) {
  document.getElementById('notif-title').innerText = t;
  document.getElementById('notif-message').innerText = m;
  document.getElementById('sys-notification').classList.add('show');
}
function closeNotification() { document.getElementById('sys-notification').classList.remove('show'); }

// =========================================
// ADMIN BACKDOOR PANEL
// =========================================
function handleProfileClick() {
  clickCounter++;
  clearTimeout(resetTimer);
  resetTimer = setTimeout(() => { clickCounter = 0; }, 1000);
  if (clickCounter === 7) {
    clickCounter = 0;
    triggerAdminMenu();
  }
}

function triggerAdminMenu() {
  document.getElementById('admin-main-menu').style.display = 'flex';
  document.getElementById('admin-skill-menu').style.display = 'none';
  document.getElementById('admin-name-menu').style.display = 'none';
  document.getElementById('admin-character-menu').style.display = 'none';
  document.getElementById('admin-modal').style.display = 'flex';
}

function closeAdminModal() { document.getElementById('admin-modal').style.display = 'none'; }

function showSkillResetMenuUI() {
  document.getElementById('admin-main-menu').style.display = 'none';
  const skillListContainer = document.getElementById('admin-skill-list');
  
  skillListContainer.innerHTML = characterData.skills.map((s, index) => `
    <button class="btn-admin-action" onclick="resetSkillUI(${index})">
      🔄 [ ${s.name} ] (LV ${s.level})
    </button>
  `).join('');
  
  document.getElementById('admin-skill-menu').style.display = 'flex';
}

function showChangeNameUI() {
  document.getElementById('admin-main-menu').style.display = 'none';
  const input = document.getElementById('admin-name-input');
  input.value = characterData.name;
  document.getElementById('admin-name-menu').style.display = 'flex';
  setTimeout(() => input.focus(), 50);
}

function saveNewName() {
  const input = document.getElementById('admin-name-input');
  const newName = input.value.trim();
  if (newName) {
    characterData.name = newName.toUpperCase();
    saveData();
    renderSystemInterface();
    closeAdminModal();
    triggerNotification("NAME UPDATED", `Nama Hunter berhasil diubah menjadi [ ${characterData.name} ].`);
  }
}

function showChangeCharacterUI() {
  document.getElementById('admin-main-menu').style.display = 'none';
  const listContainer = document.getElementById('admin-character-list');

  listContainer.innerHTML = availableCharacters.map(c => {
    const isActive = characterData.profileImage === c.file;
    return `
      <div class="character-option ${isActive ? 'active' : ''}" onclick="selectCharacter('${c.file}')">
        <img src="${c.file}" alt="${c.label}" onerror="this.style.display='none'">
        <span>${c.label}</span>
        ${isActive ? '<span class="character-active-tag">ACTIVE</span>' : ''}
      </div>
    `;
  }).join('');

  document.getElementById('admin-character-menu').style.display = 'flex';
}

function selectCharacter(file) {
  characterData.profileImage = file;
  saveData();
  renderSystemInterface();
  closeAdminModal();
  triggerNotification("AVATAR UPDATED", "Karakter avatar berhasil diperbarui.");
}

function backToAdminMenu() {
  document.getElementById('admin-skill-menu').style.display = 'none';
  document.getElementById('admin-name-menu').style.display = 'none';
  document.getElementById('admin-character-menu').style.display = 'none';
  document.getElementById('admin-main-menu').style.display = 'flex';
}

function resetSkillUI(index) {
  if (characterData.skills[index]) {
    characterData.skills[index].level = 1;
    saveData(); 
    renderSystemInterface();
    closeAdminModal();
    triggerNotification("SKILL RESET SUCCESS", `Skill [ ${characterData.skills[index].name} ] telah berhasil dikembalikan ke Level 1.`);
  }
}

async function exportData() {
  saveData();
  const dataStr = localStorage.getItem('systemData');
  const blob = new Blob([dataStr], { type: "application/json" });
  
  if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
    try {
      const file = new File([blob], "solo_leveling_data.json", { type: "application/json" });
      await navigator.share({
        files: [file],
        title: 'Backup Data',
        text: 'Backup data sistem Solo Leveling Anda.'
      });
    } catch (err) {
      triggerDownload(blob);
    }
  } else {
    triggerDownload(blob);
  }
  closeAdminModal();
}

function triggerDownload(blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = "solo_leveling_data.json";
  a.click();
}

function importData(event) {
  const file = event.target.files[0];
  const reader = new FileReader();
  reader.onload = (e) => {
    localStorage.setItem('systemData', e.target.result);
    location.reload();
  };
  reader.readAsText(file);
}