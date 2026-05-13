/**
 * js/spreads.js
 * Defines all tarot spread layouts and renders card input rows.
 */

// ── Spread Definitions ─────────────────────────────────────────────────────
const SPREADS = {
  single: [
    { id: 's1', label: 'The Card' }
  ],

  three: [
    { id: 't1', label: 'Past' },
    { id: 't2', label: 'Present' },
    { id: 't3', label: 'Future' }
  ],

  celtic: [
    { id: 'c1',  label: 'The Heart' },
    { id: 'c2',  label: 'The Cross' },
    { id: 'c3',  label: 'The Root' },
    { id: 'c4',  label: 'The Crown' },
    { id: 'c5',  label: 'The Past' },
    { id: 'c6',  label: 'The Future' },
    { id: 'c7',  label: 'Your Self' },
    { id: 'c8',  label: 'Environment' },
    { id: 'c9',  label: 'Hopes & Fears' },
    { id: 'c10', label: 'The Outcome' }
  ],

  custom: [
    { id: 'u1', label: 'Card 1' },
    { id: 'u2', label: 'Card 2' },
    { id: 'u3', label: 'Card 3' }
  ]
};

// Human-readable spread names used in the AI prompt
const SPREAD_NAMES = {
  single: 'a single card draw',
  three:  'a Past · Present · Future three-card spread',
  celtic: 'a Celtic Cross ten-card spread',
  custom: 'a custom card spread'
};

// ── Current spread state ───────────────────────────────────────────────────
let currentSpread = 'single';

// ── Render card input rows ─────────────────────────────────────────────────
function renderCards() {
  const area = document.getElementById('cards-area');
  area.innerHTML = '';

  const positions = SPREADS[currentSpread];

  positions.forEach((pos, index) => {
    const row = document.createElement('div');
    row.className = 'card-input-row';
    row.style.animationDelay = `${index * 0.07}s`;

    row.innerHTML = `
      <div class="position-label">${pos.label}</div>
      <div class="card-field-wrap">
        <input
          class="card-input"
          data-id="${pos.id}"
          type="text"
          placeholder="e.g. The Moon, Five of Cups…"
          autocomplete="off"
        />
        <label class="rev-toggle">
          <input type="checkbox" data-rev="${pos.id}" />
          <span class="rev-box">↻</span>
          <span>Rev.</span>
        </label>
      </div>
    `;

    area.appendChild(row);
  });

  // Add custom spread "add card" button
  if (currentSpread === 'custom') {
    const addBtn = document.createElement('button');
    addBtn.textContent = '+ Add another card';
    addBtn.style.cssText = `
      background: none;
      border: 1px dashed rgba(201,168,76,.2);
      color: var(--mist);
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      padding: 8px 14px;
      cursor: pointer;
      margin-top: 4px;
      transition: all .3s;
      border-radius: 1px;
    `;
    addBtn.addEventListener('mouseenter', () => addBtn.style.borderColor = 'rgba(201,168,76,.45)');
    addBtn.addEventListener('mouseleave', () => addBtn.style.borderColor = 'rgba(201,168,76,.2)');
    addBtn.addEventListener('click', () => {
      const n = SPREADS.custom.length + 1;
      SPREADS.custom.push({ id: `u${n}`, label: `Card ${n}` });
      renderCards();
    });
    area.appendChild(addBtn);
  }
}

// ── Collect card data from the form ───────────────────────────────────────
function getCards() {
  return SPREADS[currentSpread].reduce((acc, pos) => {
    const input   = document.querySelector(`[data-id="${pos.id}"]`);
    const revBox  = document.querySelector(`[data-rev="${pos.id}"]`);

    if (input && input.value.trim()) {
      acc.push({
        position: pos.label,
        card:     input.value.trim(),
        reversed: revBox ? revBox.checked : false
      });
    }

    return acc;
  }, []);
}

// ── Reset custom spread to default ────────────────────────────────────────
function resetCustomSpread() {
  SPREADS.custom = [
    { id: 'u1', label: 'Card 1' },
    { id: 'u2', label: 'Card 2' },
    { id: 'u3', label: 'Card 3' }
  ];
}
