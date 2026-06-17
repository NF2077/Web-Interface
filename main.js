class Lock {
  constructor() {
    this.pin = characterData.pin || '2077';
    this.dom = {
      lock: document.querySelector('#lock-screen-container .lock'),
      rows: document.querySelectorAll('#lock-screen-container .row'),
      code: document.querySelector('#lock-screen-container .code'),
      status: document.querySelector('#lock-screen-container .status'),
      lockScreenContainer: document.getElementById('lock-screen-container')
    };
    this.setupAudio();
    this.setupFlickity();
  }

  setupAudio() {
  if (typeof Howl !== 'undefined') {
    this.sounds = {
      select: new Howl({ src: ['sounds/lock-button.mp3'], volume: 0.5, rate: 1.4 }),
      success: new MySoundFix({ src: ['sounds/lock-online.mp3'], volume: 0.5 }),
      fail: new Howl({ src: ['sounds/lock-fail.mp3'], volume: 0.6 }),
      hover: new Howl({ src: ['sounds/lock-button.mp3'], volume: 0.2, rate: 3 })
    };
  }
}

  setupFlickity() {
    setTimeout(() => {
      this.dom.rows.forEach(row => {
        let flkty = new Flickity(row, {
          selectedAttraction: 0.25,
          friction: 0.9,
          cellAlign: 'center',
          pageDots: false,
          wrapAround: true
        });
        flkty.lastIndex = 0;
        
        flkty.on('select', () => {
          if (flkty.selectedIndex !== flkty.lastIndex) this.onChange();
          flkty.lastIndex = flkty.selectedIndex;
        });
        
        row.addEventListener('mouseenter', () => {
          if (this.sounds && this.sounds.hover) this.sounds.hover.play();
        });
      });
    }, 300);
  }

  getCode() {
    let code = '';
    this.dom.rows.forEach(row => {
      const selected = row.querySelector('.is-selected .text');
      code += selected ? selected.textContent : '0';
    });
    return code;
  }

  onChange() {
    if (this.sounds && this.sounds.select) this.sounds.select.play();
    
    this.code = this.getCode();
    this.dom.code.textContent = this.code;
    
    if (this.code === this.pin) {
      this.dom.lock.classList.add('verified');
      this.dom.status.textContent = 'UNLOCKED';
      if (this.sounds && this.sounds.success) this.sounds.success.play();

      setTimeout(() => {
        this.dom.lockScreenContainer.classList.add('fade-out');
        setTimeout(() => {
          this.dom.lockScreenContainer.style.display = 'none';
          
          const sysUI = document.getElementById('system-ui');
          sysUI.classList.add('is-visible');
          sysUI.style.display = 'flex'; 
          
          renderSystemInterface(); 
          startQuestTimer(); 
          
        }, 800);
      }, 500);
    } else {
      this.dom.lock.classList.remove('verified');
      this.dom.status.textContent = 'LOCKED';
    }
  }
}

// =========================================
// SYSTEM THEME MANAGER
// =========================================

const savedTheme = localStorage.getItem('selectedTheme');
if (savedTheme) {
  const themeLink = document.getElementById('theme-link');
  if (themeLink) themeLink.href = savedTheme;
}

function changeTheme(themePath) {
  const themeLink = document.getElementById('theme-link');
  if (themeLink) {
    localStorage.setItem('selectedTheme', themePath);
    localStorage.setItem('isUnlocked', 'true');
    
    const mainMenu = document.getElementById('admin-main-menu');
    const themeMenu = document.getElementById('admin-theme-menu');
    if (themeMenu) themeMenu.style.display = 'none';
    if (mainMenu) mainMenu.style.display = 'block';

    location.reload();
  }
}

function showThemeMenu() {
  const mainMenu = document.getElementById('admin-main-menu');
  const themeMenu = document.getElementById('admin-theme-menu');
  
  if (mainMenu) mainMenu.style.display = 'none';
  if (themeMenu) themeMenu.style.display = ''; 
}

function backToAdminMenu() {
  document.querySelectorAll('.admin-menu-container').forEach(el => {
    el.style.display = 'none';
  });
  
  const mainMenu = document.getElementById('admin-main-menu');
  if (mainMenu) {
    mainMenu.style.display = ''; 
  }

  const activeTheme = localStorage.getItem('selectedTheme') || 'style.css';
  const themeLink = document.getElementById('theme-link');
  if (themeLink) {
    themeLink.href = activeTheme;
  }
}

// Fallback untuk Howler
function MySoundFix(opt) { 
  try { 
    return new Howl(opt); 
  } catch(e) { 
    return { play: function(){} }; 
  } 
}

// =========================================
// ONBOARDING (FIRST LAUNCH ONLY)
// =========================================
class Onboarding {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.selectedPin = '';
    this.dom = {
      container: document.getElementById('onboarding-container'),
      stepName: document.getElementById('onboarding-step-name'),
      stepPin: document.getElementById('onboarding-step-pin'),
      nameInput: document.getElementById('onboarding-name-input'),
      nameNextBtn: document.getElementById('onboarding-name-next'),
      pinCode: document.getElementById('onboarding-pin-code'),
      pinRows: document.querySelectorAll('#onboarding-pin-rows .row'),
      pinConfirmBtn: document.getElementById('onboarding-pin-confirm')
    };
    this.setupNameStep();
    this.setupPinStep();
  }

  setupNameStep() {
    this.dom.nameInput.addEventListener('input', () => {
      const val = this.dom.nameInput.value.trim();
      this.dom.nameNextBtn.disabled = val.length === 0;
    });

    this.dom.nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.dom.nameInput.value.trim().length > 0) {
        this.goToPinStep();
      }
    });

    this.dom.nameNextBtn.addEventListener('click', () => this.goToPinStep());
  }

  goToPinStep() {
    const name = this.dom.nameInput.value.trim();
    if (!name) return;
    characterData.name = name.toUpperCase();
    this.dom.stepName.style.display = 'none';
    this.dom.stepPin.style.display = 'block';
    this.setupFlickityForPin();
  }

  setupFlickityForPin() {
    if (this.flktyInstances) return;
    this.flktyInstances = [];

    setTimeout(() => {
      this.dom.pinRows.forEach(row => {
        let flkty = new Flickity(row, {
          selectedAttraction: 0.25,
          friction: 0.9,
          cellAlign: 'center',
          pageDots: false,
          wrapAround: true
        });
        flkty.lastIndex = 0;

        flkty.on('select', () => {
          this.updatePinDisplay();
        });

        this.flktyInstances.push(flkty);
      });

      this.updatePinDisplay();
    }, 300);
  }

  updatePinDisplay() {
    let code = '';
    this.dom.pinRows.forEach(row => {
      const selected = row.querySelector('.is-selected .text');
      code += selected ? selected.textContent : '0';
    });
    this.selectedPin = code;
    this.dom.pinCode.textContent = code;
  }

  setupPinStep() {
    this.dom.pinConfirmBtn.addEventListener('click', () => this.complete());
  }

  complete() {
    characterData.pin = this.selectedPin || '0000';
    characterData.onboardingDone = true;
    saveData();

    this.dom.container.classList.add('fade-out');
    setTimeout(() => {
      this.dom.container.style.display = 'none';
      this.onComplete();
    }, 600);
  }
}

// =========================================
// MAIN ENTRY POINT
// =========================================
document.addEventListener("DOMContentLoaded", () => { 
  loadData(); 

  const lockScreenContainer = document.getElementById('lock-screen-container');
  const onboardingContainer = document.getElementById('onboarding-container');
  const sysUI = document.getElementById('system-ui');

  const sessionUnlocked = localStorage.getItem('isUnlocked');

  if (!characterData.onboardingDone) {
    onboardingContainer.style.display = 'flex';
    lockScreenContainer.classList.add('lock-screen-hidden');

    new Onboarding(() => {
      lockScreenContainer.classList.remove('lock-screen-hidden');
      new Lock();
    });
  } else if (sessionUnlocked === 'true') {
    onboardingContainer.style.display = 'none';
    lockScreenContainer.style.display = 'none';
    
    if (sysUI) {
      sysUI.classList.add('is-visible');
      sysUI.style.display = 'flex'; 
    }

    if (typeof renderSystemInterface === 'function') renderSystemInterface(); 
    if (typeof startQuestTimer === 'function') startQuestTimer(); 

    localStorage.removeItem('isUnlocked');

  } else {
    onboardingContainer.style.display = 'none';
    lockScreenContainer.classList.remove('lock-screen-hidden');
    new Lock();
  }
  
  const skillModal = document.getElementById('skill-modal');
  const adminModal = document.getElementById('admin-modal');
  
  if (skillModal) {
    skillModal.addEventListener('click', (e) => { if (e.target === skillModal) closeSkillModal(); });
  }
  if (adminModal) {
    adminModal.addEventListener('click', (e) => { if (e.target === adminModal) closeAdminModal(); });
  }
});