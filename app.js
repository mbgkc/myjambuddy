/* ========================================
   MyJamBuddy — app.js
   Vanilla JS: music engine, navigation,
   chord highlighting, wake lock, PWA
   ======================================== */

(function () {
  'use strict';

  // ---- Music Theory Engine ----
  var NOTES   = ['A','Bb','B','C','C#','D','Eb','E','F','F#','G','Ab'];
  var DISPLAY = ['A','B\u266D','B','C','C\u266F','D','E\u266D','E','F','F\u266F','G','A\u266D'];
  var INTERVALS  = [0, 2, 4, 5, 7, 9, 11];
  var QUALITIES  = ['maj','min','min','maj','maj','min','dim'];
  var NASHVILLE  = ['I','ii','iii','IV','V','vi','vii\u00B0'];
  var PROGRESSIONS = [
    { name: 'The 1-4-5',   sub: 'Country, folk, blues, rock', indices: [0, 3, 4] },
    { name: 'The Pop Song', sub: 'Thousands of hits',          indices: [0, 4, 5, 3] },
    { name: 'The Doo-Wop',  sub: 'Stand By Me & classics',    indices: [0, 5, 3, 4] },
  ];

  function displayNote(semitone) {
    return DISPLAY[((semitone % 12) + 12) % 12];
  }

  function getChords(key) {
    var root = NOTES.indexOf(key);
    return INTERVALS.map(function (iv, i) {
      var name = displayNote(root + iv);
      var quality = QUALITIES[i];
      var suffix = quality === 'min' ? 'm' : quality === 'dim' ? 'dim' : '';
      return {
        name: name,
        quality: quality,
        nash: NASHVILLE[i],
        label: name + suffix,
        suffix: suffix,
      };
    });
  }

  function getDisplayKey(key) {
    return DISPLAY[NOTES.indexOf(key)];
  }

  function getRelativeMinor(key) {
    return displayNote(NOTES.indexOf(key) + 9) + 'm';
  }

  function getV7(key) {
    return displayNote(NOTES.indexOf(key) + 7) + '7';
  }

  // ---- State ----
  var state = {
    panel: 0,           // 0 = keys, 1 = chords, 2 = progressions
    selectedKey: null,
    chords: [],
    highlighted: {},     // index -> true
    highlightCount: 0,
    showMore: false,
    wakeLockActive: false,
    wakeLockObj: null,
  };

  // ---- DOM refs ----
  var $ = document.getElementById.bind(document);
  var panelKeys   = $('panel-keys');
  var panelChords = $('panel-chords');
  var panelProg   = $('panel-progressions');
  var panels      = [panelKeys, panelChords, panelProg];

  var helpOverlay    = $('help-overlay');
  var helpBtnKeys    = $('help-btn-keys');
  var helpBtnChords  = $('help-btn-chords');
  var helpGotIt      = $('help-got-it');
  var helpBackdrop   = helpOverlay.querySelector('.help-backdrop');

  var wakeBtnKeys   = $('wake-btn-keys');
  var wakeBtnChords = $('wake-btn-chords');

  var moreKeysBtn = $('more-keys-btn');
  var otherKeys   = $('other-keys');

  var keyBadge      = $('key-badge');
  var keyBadgeName  = $('key-badge-name');
  var clearIndicator = $('clear-indicator');
  var keyBadgeProgName = $('key-badge-prog-name');

  var chordGrid   = $('chord-grid');
  var relMinorEl  = $('relative-minor');
  var v7El        = $('v7-chord');
  var progCards   = $('prog-cards');

  var navBackKeys   = $('nav-back-keys');
  var navToProg     = $('nav-to-prog');
  var navBackChords = $('nav-back-chords');

  // ---- Color map ----
  var CHORD_COLORS = {
    maj: '#d4a54a',
    min: '#7ba7c4',
    dim: '#b07a8a',
  };

  // ---- Navigation ----
  function showPanel(index) {
    state.panel = index;
    panels.forEach(function (p, i) {
      p.classList.remove('active', 'exit-left');
      if (i === index) {
        p.classList.add('active');
        p.removeAttribute('inert');
      } else if (i < index) {
        p.classList.add('exit-left');
        p.setAttribute('inert', '');
      } else {
        p.setAttribute('inert', '');
      }
    });
  }

  function goToKeys() {
    state.selectedKey = null;
    state.chords = [];
    state.highlighted = {};
    state.highlightCount = 0;
    state.showMore = false;
    moreKeysBtn.classList.remove('hidden');
    otherKeys.classList.add('hidden');
    moreKeysBtn.setAttribute('aria-expanded', 'false');
    showPanel(0);
  }

  // ---- Key selection ----
  function pickKey(key) {
    state.selectedKey = key;
    state.chords = getChords(key);
    state.highlighted = {};
    state.highlightCount = 0;
    renderChords();
    renderProgressions();
    updateInfoRow();
    updateKeyBadges();
    showPanel(1);
  }

  function updateKeyBadges() {
    var display = getDisplayKey(state.selectedKey);
    keyBadgeName.textContent = display;
    keyBadgeProgName.textContent = display;
  }

  // ---- Chord rendering ----
  function renderChords() {
    chordGrid.innerHTML = '';
    state.chords.forEach(function (chord, i) {
      var isRoot = i === 0;
      var btn = document.createElement('button');
      btn.className = 'chord-btn' + (isRoot ? ' root' : '');
      btn.setAttribute('data-index', i);
      btn.setAttribute('aria-label',
        chord.label + ', ' + chord.quality + ', ' + chord.nash);
      btn.style.setProperty('--chord-color', CHORD_COLORS[chord.quality]);
      btn.style.setProperty('--highlight-bg', CHORD_COLORS[chord.quality] + '18');

      var nameSpan = document.createElement('span');
      nameSpan.className = 'chord-name';

      var noteSpan = document.createElement('span');
      noteSpan.className = 'chord-note';
      noteSpan.textContent = chord.name;
      nameSpan.appendChild(noteSpan);

      if (chord.suffix) {
        var suffSpan = document.createElement('span');
        suffSpan.className = 'chord-suffix';
        suffSpan.textContent = chord.suffix;
        nameSpan.appendChild(suffSpan);
      }

      var nashSpan = document.createElement('span');
      nashSpan.className = 'chord-nash';
      nashSpan.textContent = chord.nash;

      btn.appendChild(nameSpan);
      btn.appendChild(nashSpan);

      btn.addEventListener('click', function () {
        toggleChord(i);
      });

      chordGrid.appendChild(btn);
    });
  }

  // ---- Chord highlighting ----
  function toggleChord(index) {
    if (state.highlighted[index]) {
      delete state.highlighted[index];
      state.highlightCount--;
    } else {
      state.highlighted[index] = true;
      state.highlightCount++;
    }
    updateChordHighlights();
  }

  function clearHighlights() {
    state.highlighted = {};
    state.highlightCount = 0;
    updateChordHighlights();
  }

  function updateChordHighlights() {
    var hasAny = state.highlightCount > 0;
    var buttons = chordGrid.querySelectorAll('.chord-btn');
    buttons.forEach(function (btn) {
      var idx = parseInt(btn.getAttribute('data-index'), 10);
      var isHighlighted = !!state.highlighted[idx];
      btn.classList.toggle('highlighted', isHighlighted);
      btn.classList.toggle('dimmed', hasAny && !isHighlighted);
    });

    // Update clear indicator
    if (hasAny) {
      clearIndicator.classList.remove('hidden');
      keyBadge.classList.add('has-highlights');
    } else {
      clearIndicator.classList.add('hidden');
      keyBadge.classList.remove('has-highlights');
    }
  }

  // ---- Info row ----
  function updateInfoRow() {
    relMinorEl.textContent = getRelativeMinor(state.selectedKey);
    v7El.textContent = getV7(state.selectedKey);
  }

  // ---- Progressions ----
  function renderProgressions() {
    progCards.innerHTML = '';
    PROGRESSIONS.forEach(function (prog) {
      var pChords = prog.indices.map(function (i) { return state.chords[i]; });
      var nashNums = prog.indices.map(function (i) { return NASHVILLE[i]; });

      var card = document.createElement('div');
      card.className = 'prog-card';

      // Header
      var header = document.createElement('div');
      header.className = 'prog-header';
      var nameEl = document.createElement('span');
      nameEl.className = 'prog-name';
      nameEl.textContent = prog.name;
      var descEl = document.createElement('span');
      descEl.className = 'prog-desc';
      descEl.textContent = prog.sub;
      header.appendChild(nameEl);
      header.appendChild(descEl);
      card.appendChild(header);

      // Nashville row
      var nashRow = document.createElement('div');
      nashRow.className = 'prog-nash-row';
      nashNums.forEach(function (n) {
        var s = document.createElement('span');
        s.className = 'prog-nash';
        s.textContent = n;
        nashRow.appendChild(s);
      });
      card.appendChild(nashRow);

      // Chord names row
      var chordRow = document.createElement('div');
      chordRow.className = 'prog-chord-row';
      pChords.forEach(function (c) {
        var s = document.createElement('span');
        s.className = 'prog-chord';
        s.style.color = CHORD_COLORS[c.quality];
        s.textContent = c.label;
        chordRow.appendChild(s);
      });
      card.appendChild(chordRow);

      // Arrow row
      var arrowRow = document.createElement('div');
      arrowRow.className = 'prog-arrow-row';
      pChords.forEach(function (_, ci) {
        var s = document.createElement('span');
        s.className = 'prog-arrow';
        s.textContent = ci < pChords.length - 1 ? '\u2192' : '\u21BB';
        arrowRow.appendChild(s);
      });
      card.appendChild(arrowRow);

      progCards.appendChild(card);
    });
  }

  // ---- Help overlay ----
  var helpTriggerEl = null;

  function showHelp() {
    helpTriggerEl = document.activeElement;
    helpOverlay.classList.remove('hidden');
    helpGotIt.focus();
  }

  function hideHelp() {
    helpOverlay.classList.add('hidden');
    if (helpTriggerEl) {
      helpTriggerEl.focus();
      helpTriggerEl = null;
    }
  }

  // Close help on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !helpOverlay.classList.contains('hidden')) {
      hideHelp();
    }
  });

  // Trap focus within help modal when open
  helpOverlay.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var focusable = helpOverlay.querySelectorAll('button');
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // ---- Wake Lock ----
  var wakeLockSupported = 'wakeLock' in navigator;

  function updateWakeButtons() {
    var btns = [wakeBtnKeys, wakeBtnChords];
    btns.forEach(function (btn) {
      if (!wakeLockSupported) {
        btn.classList.add('unsupported');
        return;
      }
      btn.classList.toggle('active', state.wakeLockActive);
    });
  }

  async function toggleWakeLock() {
    if (!wakeLockSupported) return;

    if (state.wakeLockObj) {
      try { await state.wakeLockObj.release(); } catch (e) { /* ignore */ }
      state.wakeLockObj = null;
      state.wakeLockActive = false;
    } else {
      try {
        state.wakeLockObj = await navigator.wakeLock.request('screen');
        state.wakeLockActive = true;
        state.wakeLockObj.addEventListener('release', function () {
          state.wakeLockActive = false;
          state.wakeLockObj = null;
          updateWakeButtons();
        });
      } catch (e) {
        state.wakeLockActive = false;
      }
    }
    updateWakeButtons();
  }

  // Re-acquire wake lock when page becomes visible again
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && state.wakeLockActive && !state.wakeLockObj) {
      navigator.wakeLock.request('screen').then(function (wl) {
        state.wakeLockObj = wl;
        wl.addEventListener('release', function () {
          state.wakeLockActive = false;
          state.wakeLockObj = null;
          updateWakeButtons();
        });
      }).catch(function () {});
    }
  });

  // ---- Swipe gestures ----
  var touchStartX = null;
  var touchEndX = null;
  var SWIPE_THRESHOLD = 60;
  var SWIPE_THRESHOLD_BACK = 120; // Higher threshold for destructive back-to-keys swipe

  document.addEventListener('touchstart', function (e) {
    touchStartX = e.targetTouches[0].clientX;
    touchEndX = null;
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    touchEndX = e.targetTouches[0].clientX;
  }, { passive: true });

  document.addEventListener('touchend', function () {
    if (touchStartX === null || touchEndX === null) return;
    var dist = touchStartX - touchEndX;
    if (Math.abs(dist) < SWIPE_THRESHOLD) return;

    if (dist > 0) {
      // Swipe left
      if (state.panel === 1) showPanel(2);
    } else {
      // Swipe right
      if (state.panel === 2) showPanel(1);
      else if (state.panel === 1 && Math.abs(dist) >= SWIPE_THRESHOLD_BACK) goToKeys();
    }
    touchStartX = null;
    touchEndX = null;
  });

  // ---- Event bindings ----

  // Key picker buttons
  document.querySelectorAll('.key-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      pickKey(btn.getAttribute('data-key'));
    });
  });

  // More keys toggle
  moreKeysBtn.addEventListener('click', function () {
    state.showMore = true;
    moreKeysBtn.classList.add('hidden');
    otherKeys.classList.remove('hidden');
    moreKeysBtn.setAttribute('aria-expanded', 'true');
  });

  // Help buttons
  helpBtnKeys.addEventListener('click', showHelp);
  helpBtnChords.addEventListener('click', showHelp);
  helpGotIt.addEventListener('click', hideHelp);
  helpBackdrop.addEventListener('click', hideHelp);

  // Wake lock buttons
  wakeBtnKeys.addEventListener('click', toggleWakeLock);
  wakeBtnChords.addEventListener('click', toggleWakeLock);

  // Key badge clear
  keyBadge.addEventListener('click', clearHighlights);

  // Bottom nav
  navBackKeys.addEventListener('click', goToKeys);
  navToProg.addEventListener('click', function () { showPanel(2); });
  navBackChords.addEventListener('click', function () { showPanel(1); });

  // ---- Init ----
  updateWakeButtons();

  // ---- Service Worker Registration ----
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
