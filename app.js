/* ========================================
   MyJamBuddy — app.js
   Vanilla JS: music engine, navigation,
   chord highlighting, wake lock, PWA
   ======================================== */

(function () {
  'use strict';

  // ---- Version ----
  // Bump on every release. Drives help-overlay version display and
  // service worker cache name.
  var APP_VERSION = '2.4';

  // ---- Storage helpers (private browsing / artifact env safe) ----
  function lsGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  // ---- Music Theory Engine ----
  var NOTES   = ['A','Bb','B','C','C#','D','Eb','E','F','F#','G','Ab'];
  var DISPLAY = ['A','B\u266D','B','C','C\u266F','D','E\u266D','E','F','F\u266F','G','A\u266D'];
  var INTERVALS  = [0, 2, 4, 5, 7, 9, 11];
  var QUALITIES  = ['maj','min','min','maj','maj','min','dim'];
  var NASHVILLE  = ['I','ii','iii','IV','V','vi','vii\u00B0'];
  var PROGRESSIONS = [
    { name: 'The 1-4-5',    sub: 'Country, folk, blues, rock', indices: [0, 3, 4] },
    { name: 'The Pop Song', sub: 'Thousands of hits',          indices: [0, 4, 5, 3] },
    { name: 'The Doo-Wop',  sub: 'Stand By Me & classics',     indices: [0, 5, 3, 4] },
  ];
  // 12-bar blues — rendered as a 4-column × 3-row grid, not a row.
  var BLUES_PATTERN = [
    0, 0, 0, 0,   // I  I  I  I
    3, 3, 0, 0,   // IV IV I  I
    4, 3, 0, 4,   // V  IV I  V
  ];

  // Friendly roots for capo suggestions (F intentionally removed in V2.1).
  var FRIENDLY_ROOTS = ['G', 'C', 'D', 'A', 'E'];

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

  function getCapoOptions(key) {
    var rootSemitone = NOTES.indexOf(key);
    var options = [];
    for (var fret = 1; fret <= 7; fret++) {
      var shapeSemitone = ((rootSemitone - fret) + 12) % 12;
      var shapeNote = NOTES[shapeSemitone];
      if (FRIENDLY_ROOTS.indexOf(shapeNote) !== -1) {
        options.push({ fret: fret, root: shapeNote });
      }
    }
    return options.slice(0, 2);
  }

  function shapeKeyForCapo(key, capoFret) {
    return NOTES[((NOTES.indexOf(key) - capoFret) + 12) % 12];
  }

  function ordinal(n) {
    var s = ['th', 'st', 'nd', 'rd'];
    var v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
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
    capoFret: null,        // null or integer 1-7
    capoRoot: null,        // null or friendly root key string ("G", "C"...)
    capoOptions: [],       // computed when key selected: [{fret, root}, ...]
    capoExpanded: false,   // is the capo pill picker visible?
    // A/B sections: SETS of scale-degree indices (0-6), not sequences.
    // Index-based so tags survive capo changes (capo only renames displays).
    sectionsActive: false,
    sectionA: {},          // index -> true
    sectionB: {},          // index -> true
    pickerStep: 0,         // 0 = closed, 1 = picking A, 2 = picking B
    pickerA: {},           // in-progress picks (committed on Done)
    pickerB: {},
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
  var progCapoIndicator = $('prog-capo-indicator');

  var chordGrid   = $('chord-grid');
  var relMinorEl  = $('relative-minor');
  var v7El        = $('v7-chord');
  var progCards   = $('prog-cards');
  var infoRow     = $('info-row');

  var capoRowCollapsed = $('capo-row-collapsed');
  var capoRowExpanded  = $('capo-row-expanded');
  var capoBtn          = $('capo-btn');
  var capoBtnText      = $('capo-btn-text');
  var capoBtnX         = $('capo-btn-x');

  var sectionsBtn        = $('sections-btn');
  var sectionsBtnDivider = $('sections-btn-divider');
  var sectionsBtnX       = $('sections-btn-x');
  var sectionsOverlay    = $('sections-overlay');
  var sectionsStepEl     = $('sections-step');
  var sectionsTitleEl    = $('sections-title');
  var sectionsSubtitleEl = $('sections-subtitle');
  var sectionsPickerGrid = $('sections-picker-grid');
  var sectionsSecondary  = $('sections-secondary');
  var sectionsPrimary    = $('sections-primary');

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
    state.capoOptions = [];
    resetCapo();
    resetSections();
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
    state.capoOptions = getCapoOptions(key);
    resetCapo();
    resetSections();
    renderSectionsBtn();
    renderCapoRow();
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
    if (state.capoFret !== null) {
      progCapoIndicator.textContent = ' · Capo ' + state.capoFret;
      progCapoIndicator.classList.remove('hidden');
    } else {
      progCapoIndicator.textContent = '';
      progCapoIndicator.classList.add('hidden');
    }
  }

  // ---- Chord rendering ----
  function renderChords() {
    if (state.sectionsActive) {
      renderStackedSections();
      return;
    }
    chordGrid.classList.remove('stacked');
    chordGrid.innerHTML = '';
    var hasCapo = state.capoFret !== null;
    var displayChords = hasCapo
      ? getChords(shapeKeyForCapo(state.selectedKey, state.capoFret))
      : state.chords;

    displayChords.forEach(function (chord, i) {
      var actual = state.chords[i];
      var isRoot = i === 0;
      var btn = document.createElement('button');
      btn.className = 'chord-btn' + (isRoot ? ' root' : '');
      btn.setAttribute('data-index', i);
      btn.setAttribute('aria-label',
        hasCapo
          ? chord.label + ' shape (sounds ' + actual.label + '), ' + chord.nash
          : chord.label + ', ' + chord.quality + ', ' + chord.nash);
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

      btn.appendChild(nameSpan);

      if (hasCapo) {
        if (isRoot) {
          var actualRoot = document.createElement('span');
          actualRoot.className = 'chord-actual-root';
          var actualLabel = document.createElement('span');
          actualLabel.className = 'chord-actual-label';
          actualLabel.textContent = 'actual ';
          actualRoot.appendChild(actualLabel);
          actualRoot.appendChild(document.createTextNode(actual.label));
          btn.appendChild(actualRoot);
        } else {
          var actualSmall = document.createElement('span');
          actualSmall.className = 'chord-actual';
          actualSmall.textContent = actual.label;
          btn.appendChild(actualSmall);
        }
      }

      var nashSpan = document.createElement('span');
      nashSpan.className = 'chord-nash';
      nashSpan.textContent = chord.nash;
      btn.appendChild(nashSpan);

      btn.addEventListener('click', function () {
        toggleChord(i);
      });

      chordGrid.appendChild(btn);
    });

    updateChordHighlights();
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

  // ---- Capo ----
  function resetCapo() {
    state.capoFret = null;
    state.capoRoot = null;
    state.capoExpanded = false;
  }

  function renderCapoRow() {
    var hasCapo = state.capoFret !== null;
    var expanded = state.capoExpanded;

    if (expanded) {
      capoRowCollapsed.classList.add('hidden');
      capoRowExpanded.classList.remove('hidden');
      infoRow.classList.add('no-top-border');

      // Rebuild pill list (label + pills)
      capoRowExpanded.innerHTML = '';
      var labelEl = document.createElement('span');
      labelEl.className = 'capo-expand-label';
      labelEl.innerHTML = 'Capo<span class="capo-instrument-tag">guitar</span>';
      capoRowExpanded.appendChild(labelEl);

      var pills = [{ fret: null, root: null, label: 'None' }].concat(
        state.capoOptions.map(function (opt) {
          return {
            fret: opt.fret,
            root: opt.root,
            label: ordinal(opt.fret) + ' · root ' + getDisplayKey(opt.root),
          };
        })
      );

      pills.forEach(function (p) {
        var pill = document.createElement('button');
        pill.className = 'capo-pill';
        pill.type = 'button';
        if ((p.fret === null && state.capoFret === null) ||
            (p.fret !== null && p.fret === state.capoFret)) {
          pill.classList.add('selected');
        }
        pill.textContent = p.label;
        pill.addEventListener('click', function () {
          selectCapo(p.fret, p.root);
        });
        capoRowExpanded.appendChild(pill);
      });
    } else {
      capoRowCollapsed.classList.remove('hidden');
      capoRowExpanded.classList.add('hidden');
      infoRow.classList.remove('no-top-border');

      if (hasCapo) {
        capoBtn.classList.add('active');
        capoBtn.setAttribute('aria-expanded', 'false');
        capoBtnText.innerHTML = 'Capo ' + state.capoFret +
          ' <span class="capo-btn-sub">root ' + getDisplayKey(state.capoRoot) + '</span>';
        capoBtnX.classList.remove('hidden');
      } else {
        capoBtn.classList.remove('active');
        capoBtn.setAttribute('aria-expanded', 'false');
        capoBtnText.textContent = 'Capo';
        capoBtnX.classList.add('hidden');
      }
    }
  }

  function openCapoPicker() {
    state.capoExpanded = true;
    renderCapoRow();
  }

  function selectCapo(fret, root) {
    state.capoFret = fret;
    state.capoRoot = root;
    state.capoExpanded = false;
    renderCapoRow();
    renderChords();
    renderProgressions();
    updateInfoRow();
    updateKeyBadges();
  }

  function clearCapo() {
    state.capoFret = null;
    state.capoRoot = null;
    state.capoExpanded = false;
    renderCapoRow();
    renderChords();
    renderProgressions();
    updateInfoRow();
    updateKeyBadges();
  }

  // Tap behavior on the collapsed capo button:
  //   - inactive (no capo set): tap opens the picker.
  //   - active (capo set): tap anywhere on the button clears the capo.
  // The ✕ glyph stays as a visual affordance cue but isn't a separate target.
  capoBtn.addEventListener('click', function () {
    if (state.capoFret !== null) {
      clearCapo();
    } else {
      openCapoPicker();
    }
  });

  // ---- A/B Sections ----
  // SET capture (which chords are in A / in B), never sequence — see
  // AB-SECTIONS-PLAN-v1.md. Tags are scale-degree indices, so they read
  // through capo changes the same way the grid does. Chords tagged in both
  // sections render in both groups: the duplication is the value.

  function sectionHasAny(set) {
    return Object.keys(set).length > 0;
  }

  function resetSections() {
    state.sectionsActive = false;
    state.sectionA = {};
    state.sectionB = {};
    closeSectionsPicker();
  }

  function displayedChords() {
    return state.capoFret !== null
      ? getChords(shapeKeyForCapo(state.selectedKey, state.capoFret))
      : state.chords;
  }

  // Tap behavior on the A-B button (differs from Capo deliberately, per plan):
  //   - inactive: opens the 2-step picker
  //   - active, tap on ✕: clears sections, back to full grid
  //   - active, tap elsewhere: re-opens picker pre-populated (edit)
  sectionsBtn.addEventListener('click', function (e) {
    if (state.sectionsActive && e.target === sectionsBtnX) {
      clearSections();
      return;
    }
    openSectionsPicker();
  });

  function openSectionsPicker() {
    state.pickerA = Object.assign({}, state.sectionA);
    state.pickerB = Object.assign({}, state.sectionB);
    state.pickerStep = 1;
    sectionsOverlay.classList.remove('hidden');
    sectionsBtn.setAttribute('aria-expanded', 'true');
    renderSectionsPicker();
    sectionsPrimary.focus();
  }

  function closeSectionsPicker() {
    state.pickerStep = 0;
    state.pickerA = {};
    state.pickerB = {};
    sectionsOverlay.classList.add('hidden');
    sectionsBtn.setAttribute('aria-expanded', 'false');
  }

  function renderSectionsPicker() {
    var step = state.pickerStep;
    var picks = step === 1 ? state.pickerA : state.pickerB;

    sectionsStepEl.textContent = 'Step ' + step + ' of 2';
    sectionsTitleEl.textContent = step === 1 ? 'Add A chords' : 'Add B chords';
    if (step === 1) {
      sectionsSubtitleEl.textContent = 'Tap the chords in the A section. Tap again to remove.';
    } else {
      sectionsSubtitleEl.innerHTML = 'Chords tagged for A show a small <span class="accent">A</span>. They stay in A. Add any B chords now.';
    }
    sectionsSecondary.innerHTML = step === 1 ? 'Cancel' : '&larr; Back';
    sectionsPrimary.innerHTML = step === 1 ? 'Next &rarr;' : 'Done';

    sectionsPickerGrid.innerHTML = '';
    var chords = displayedChords();
    chords.forEach(function (chord, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sec-pick-btn' + (i === 0 ? ' root' : '') + (picks[i] ? ' selected' : '');
      btn.setAttribute('aria-pressed', picks[i] ? 'true' : 'false');
      btn.setAttribute('aria-label',
        chord.label + ', ' + chord.nash +
        (picks[i] ? ', tagged' : '') +
        (step === 2 && state.pickerA[i] ? ', in section A' : ''));

      if (step === 2 && state.pickerA[i]) {
        var badge = document.createElement('span');
        badge.className = 'a-badge';
        badge.textContent = 'A';
        btn.appendChild(badge);
      }

      var nameSpan = document.createElement('span');
      nameSpan.className = 'chord-name';

      var noteSpan = document.createElement('span');
      noteSpan.className = 'chord-note';
      noteSpan.textContent = chord.name;
      noteSpan.style.color = CHORD_COLORS[chord.quality];
      nameSpan.appendChild(noteSpan);

      if (chord.suffix) {
        var suffSpan = document.createElement('span');
        suffSpan.className = 'chord-suffix';
        suffSpan.textContent = chord.suffix;
        suffSpan.style.color = CHORD_COLORS[chord.quality];
        nameSpan.appendChild(suffSpan);
      }

      btn.appendChild(nameSpan);

      var nashSpan = document.createElement('span');
      nashSpan.className = 'chord-nash';
      nashSpan.textContent = chord.nash;
      btn.appendChild(nashSpan);

      btn.addEventListener('click', function () {
        if (picks[i]) { delete picks[i]; } else { picks[i] = true; }
        renderSectionsPicker();
      });

      sectionsPickerGrid.appendChild(btn);
    });
  }

  sectionsPrimary.addEventListener('click', function () {
    if (state.pickerStep === 1) {
      state.pickerStep = 2;
      renderSectionsPicker();
    } else {
      // Done: commit picks. Nothing tagged at all = same as clearing.
      state.sectionA = Object.assign({}, state.pickerA);
      state.sectionB = Object.assign({}, state.pickerB);
      state.sectionsActive = sectionHasAny(state.sectionA) || sectionHasAny(state.sectionB);
      closeSectionsPicker();
      if (state.sectionsActive) clearHighlights();
      renderSectionsBtn();
      renderChords();
    }
  });

  sectionsSecondary.addEventListener('click', function () {
    if (state.pickerStep === 1) {
      closeSectionsPicker();
    } else {
      state.pickerStep = 1;
      renderSectionsPicker();
    }
  });

  sectionsOverlay.querySelector('.sections-backdrop').addEventListener('click', closeSectionsPicker);

  function clearSections() {
    resetSections();
    renderSectionsBtn();
    renderChords();
  }

  function renderSectionsBtn() {
    if (state.sectionsActive) {
      sectionsBtn.classList.add('active');
      sectionsBtnDivider.classList.remove('hidden');
      sectionsBtnX.classList.remove('hidden');
    } else {
      sectionsBtn.classList.remove('active');
      sectionsBtnDivider.classList.add('hidden');
      sectionsBtnX.classList.add('hidden');
    }
  }

  function renderStackedSections() {
    chordGrid.classList.add('stacked');
    chordGrid.innerHTML = '';
    var hasCapo = state.capoFret !== null;
    var chords = displayedChords();

    [
      { label: 'A', set: state.sectionA },
      { label: 'B', set: state.sectionB },
    ].forEach(function (group) {
      if (!sectionHasAny(group.set)) return;

      var groupEl = document.createElement('div');
      groupEl.className = 'section-group';
      groupEl.setAttribute('role', 'group');
      groupEl.setAttribute('aria-label', group.label + ' section chords');

      var heading = document.createElement('div');
      heading.className = 'section-heading';
      heading.textContent = group.label;
      groupEl.appendChild(heading);

      var chordsEl = document.createElement('div');
      chordsEl.className = 'section-chords';

      // Grid order (I, ii, iii...) within each group.
      chords.forEach(function (chord, i) {
        if (!group.set[i]) return;
        var actual = state.chords[i];

        var cell = document.createElement('div');
        cell.className = 'section-chord';
        cell.setAttribute('aria-label',
          hasCapo
            ? chord.label + ' shape (sounds ' + actual.label + '), ' + chord.nash
            : chord.label + ', ' + chord.quality + ', ' + chord.nash);

        var nameSpan = document.createElement('span');
        nameSpan.className = 'chord-name';

        var noteSpan = document.createElement('span');
        noteSpan.className = 'chord-note';
        noteSpan.textContent = chord.name;
        noteSpan.style.color = CHORD_COLORS[chord.quality];
        nameSpan.appendChild(noteSpan);

        if (chord.suffix) {
          var suffSpan = document.createElement('span');
          suffSpan.className = 'chord-suffix';
          suffSpan.textContent = chord.suffix;
          suffSpan.style.color = CHORD_COLORS[chord.quality];
          nameSpan.appendChild(suffSpan);
        }

        cell.appendChild(nameSpan);

        if (hasCapo) {
          var actualSmall = document.createElement('span');
          actualSmall.className = 'chord-actual';
          actualSmall.textContent = actual.label;
          cell.appendChild(actualSmall);
        }

        var nashSpan = document.createElement('span');
        nashSpan.className = 'chord-nash';
        nashSpan.textContent = chord.nash;
        cell.appendChild(nashSpan);

        chordsEl.appendChild(cell);
      });

      groupEl.appendChild(chordsEl);
      chordGrid.appendChild(groupEl);
    });
  }

  // ---- Info row ----
  function updateInfoRow() {
    var hasCapo = state.capoFret !== null;
    if (hasCapo) {
      var shapeKey = shapeKeyForCapo(state.selectedKey, state.capoFret);
      // Relative minor: shape (actual)
      relMinorEl.innerHTML = getRelativeMinor(shapeKey) +
        ' <span class="info-actual">(' + getRelativeMinor(state.selectedKey) + ')</span>';
      // Common swap: shape V7
      v7El.textContent = getV7(shapeKey);
    } else {
      relMinorEl.textContent = getRelativeMinor(state.selectedKey);
      v7El.textContent = getV7(state.selectedKey);
    }
  }

  // ---- Progressions ----
  function renderProgressions() {
    progCards.innerHTML = '';
    var hasCapo = state.capoFret !== null;
    var displayChords = hasCapo
      ? getChords(shapeKeyForCapo(state.selectedKey, state.capoFret))
      : state.chords;

    PROGRESSIONS.forEach(function (prog) {
      var pChords = prog.indices.map(function (i) { return displayChords[i]; });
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

      progCards.appendChild(card);
    });

    // 12-bar blues card \u2014 special-cased 4-column \u00D7 3-row grid
    var bluesCard = document.createElement('div');
    bluesCard.className = 'prog-card prog-card-blues';

    var bluesHeader = document.createElement('div');
    bluesHeader.className = 'prog-header';
    var bluesName = document.createElement('span');
    bluesName.className = 'prog-name';
    bluesName.textContent = '12-Bar Blues';
    var bluesDesc = document.createElement('span');
    bluesDesc.className = 'prog-desc';
    bluesDesc.textContent = 'Blues, rock & roll, R&B';
    bluesHeader.appendChild(bluesName);
    bluesHeader.appendChild(bluesDesc);
    bluesCard.appendChild(bluesHeader);

    var bluesGrid = document.createElement('div');
    bluesGrid.className = 'blues-grid';
    BLUES_PATTERN.forEach(function (idx) {
      var chord = displayChords[idx];
      var cell = document.createElement('div');
      cell.className = 'blues-cell';

      var cellNash = document.createElement('div');
      cellNash.className = 'blues-cell-nash';
      cellNash.textContent = NASHVILLE[idx];

      var cellChord = document.createElement('div');
      cellChord.className = 'blues-cell-chord';
      cellChord.style.color = CHORD_COLORS[chord.quality];
      cellChord.textContent = chord.label;

      cell.appendChild(cellNash);
      cell.appendChild(cellChord);
      bluesGrid.appendChild(cell);
    });
    bluesCard.appendChild(bluesGrid);
    progCards.appendChild(bluesCard);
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
    if (e.key === 'Escape' && !sectionsOverlay.classList.contains('hidden')) {
      closeSectionsPicker();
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

  // ---- Theme ----
  var themePillBtns = document.querySelectorAll('[data-theme-set]');
  var themeStatusEl = $('theme-status');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  var lightMQ = window.matchMedia('(prefers-color-scheme: light)');

  function effectiveTheme(theme) {
    if (theme === 'auto') return lightMQ.matches ? 'light' : 'dark';
    return theme;
  }

  function updateThemeStatus(theme) {
    if (!themeStatusEl) return;
    themeStatusEl.textContent = theme === 'auto'
      ? 'following system: ' + effectiveTheme(theme)
      : '';
  }

  function updateThemeColorMeta(theme) {
    if (!themeColorMeta) return;
    themeColorMeta.setAttribute(
      'content',
      effectiveTheme(theme) === 'light' ? '#f5f0e6' : '#141210'
    );
  }

  function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    lsSet('themePref', theme);
    themePillBtns.forEach(function (b) {
      b.classList.toggle('active', b.dataset.themeSet === theme);
    });
    updateThemeStatus(theme);
    updateThemeColorMeta(theme);
  }

  themePillBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTheme(btn.dataset.themeSet);
    });
  });

  lightMQ.addEventListener('change', function () {
    if (document.body.getAttribute('data-theme') === 'auto') {
      updateThemeStatus('auto');
      updateThemeColorMeta('auto');
    }
  });

  setTheme(lsGet('themePref') || 'auto');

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

  var helpVersionEl = $('help-version-number');
  if (helpVersionEl) helpVersionEl.textContent = APP_VERSION;

  // ---- Service Worker Registration ----
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
