/**
 * js/render.js
 * Builds and injects the reading output HTML from parsed model data.
 */

// ── Render full reading ────────────────────────────────────────────────────
/**
 * Takes parsed JSON from the model and renders it into the DOM.
 *
 * @param {Object} data       - { cards: [], synthesis: '' }
 * @param {string} engineName - Human-readable model name for credit line
 */
function renderReading(data, engineName) {
  const body = document.getElementById('reading-body');
  body.innerHTML = '';

  const cards     = Array.isArray(data.cards) ? data.cards : [];
  const synthesis = typeof data.synthesis === 'string' ? data.synthesis : '';

  // Render each card interpretation
  cards.forEach((card, index) => {
    const block = document.createElement('div');
    block.className = 'card-reading';
    block.style.animation = `fadeUp 0.5s ${index * 0.12}s ease both`;

    block.innerHTML = `
      <div class="card-name-row">
        <span class="card-name">${card.card || 'Unknown card'}</span>
        <span class="card-pos">${card.position || ''}</span>
        ${card.reversed ? '<span class="card-rev-tag">Reversed</span>' : ''}
      </div>
      <p class="card-text">${card.interpretation || ''}</p>
    `;

    body.appendChild(block);
  });

  // Render synthesis
  if (synthesis) {
    const synBlock = document.createElement('div');
    synBlock.className = 'synthesis-block';
    synBlock.style.animation = `fadeUp 0.5s ${cards.length * 0.12 + 0.1}s ease both`;

    synBlock.innerHTML = `
      <p class="synthesis-title">✦ &nbsp; The Weaving &nbsp; ✦</p>
      <p class="synthesis-text">${synthesis}</p>
    `;

    body.appendChild(synBlock);
  }

  // Set model credit line
  document.getElementById('model-credit').textContent = `interpreted by ${engineName}`;

  // Switch view: hide form, show reading
  document.getElementById('form-section').style.display = 'none';
  document.getElementById('reading-output').classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Reset to form view ────────────────────────────────────────────────────
function resetToForm() {
  document.getElementById('reading-output').classList.remove('active');
  document.getElementById('reading-body').innerHTML = '';
  document.getElementById('form-section').style.display = 'block';
  document.getElementById('ctx-input').value = '';
  resetCustomSpread();
  renderCards();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Show / hide error ─────────────────────────────────────────────────────
function showError(message, autoDismissMs = 0) {
  const el = document.getElementById('err-msg');
  el.textContent = message;
  el.classList.add('active');
  if (autoDismissMs > 0) {
    setTimeout(() => el.classList.remove('active'), autoDismissMs);
  }
}

function hideError() {
  document.getElementById('err-msg').classList.remove('active');
}

// ── Toggle loading state ──────────────────────────────────────────────────
function setLoading(isLoading, modelLabel = '') {
  const wrap = document.getElementById('loading-wrap');
  const btn  = document.getElementById('read-btn');

  if (isLoading) {
    wrap.classList.add('active');
    btn.disabled = true;
    document.getElementById('loading-model').textContent = modelLabel;
  } else {
    wrap.classList.remove('active');
    btn.disabled = false;
  }
}
