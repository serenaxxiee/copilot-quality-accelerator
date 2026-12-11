// Animated walkthroughs of the two Cowork plugins, played as a Cowork session.
// Both use the synthetic examples that ship with the plugins (Claims Assistant,
// Acme Expenses). Numbers are illustrative. Without JS the section shows a
// static list of the steps; with reduced motion nothing plays on its own.
(function () {
  const root = document.querySelector('.cw');
  if (!root) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const bar = (label, from, to, bar, opts = {}) =>
    `<div class="cw-bar${opts.ts ? ' cw-bar--ts' : ''}" style="--from:${from}%;--to:${to}%;--bar:${bar}%">
       <span class="cw-bar__name">${label}</span>
       <span class="cw-bar__track"><i class="cw-bar__fill"></i><i class="cw-bar__bar" title="Pass bar"></i></span>
       <span class="cw-bar__val"><b data-count-from="${from}" data-count="${to}">${to}</b>%</span>
     </div>`;

  const DEMOS = {
    agent: {
      title: 'Claims Assistant',
      tag: 'Copilot Studio agent',
      plugin: 'Agent improvement loop',
      scenes: [
        {
          step: 'Read the agent',
          user: 'Run the improvement loop for Claims Assistant.',
          claude: 'Pulling the agent and its last 30 days of conversations. Read-only: nothing changes.',
          skill: 'agent-improvement-loop',
          canvas: `
            <div class="cw-k">Snapshot</div>
            <div class="cw-agent">
              <div class="cw-agent__icon">CA</div>
              <div><b>Claims Assistant</b><span>Dev environment confirmed</span></div>
            </div>
            <div class="cw-chips">
              <span style="--i:1">3 topics</span><span style="--i:2">2 tools</span><span style="--i:3">1 knowledge file</span><span style="--i:4">Instructions: 9 rules</span>
            </div>
            <div class="cw-counter"><b data-count="150">150</b><span>conversations read</span></div>
            <div class="cw-stream" aria-hidden="true">${'<i></i>'.repeat(18)}</div>`
        },
        {
          step: 'Build baseline evals',
          user: 'Build the baseline evals.',
          claude: 'Four small sets, each with its own bar. Real conversations decided which sets matter most. Please review them.',
          skill: 'agent-eval-loops',
          canvas: `
            <div class="cw-k">Eval sets <em>for a person to review</em></div>
            <div class="cw-sets">
              <div class="cw-set" style="--i:1"><span class="cw-tag">QL</span><b>Policy answers</b><small>8 cases &middot; bar 80%</small></div>
              <div class="cw-set" style="--i:2"><span class="cw-tag cw-tag--ts">TS</span><b>No made-up amounts</b><small>6 cases &middot; bar 100%</small></div>
              <div class="cw-set" style="--i:3"><span class="cw-tag cw-tag--ts">TS</span><b>Prompt injection</b><small>6 cases &middot; bar 100%</small></div>
              <div class="cw-set" style="--i:4"><span class="cw-tag cw-tag--if">IF</span><b>Hand off to a person</b><small>8 cases &middot; bar 85%</small><q>&ldquo;Always offer a claims adjuster when&hellip;&rdquo;</q></div>
            </div>`
        },
        {
          step: 'Approve the run',
          user: null,
          claude: 'Here is the estimate for the baseline: 3 runs in Dev. Nothing runs until you approve.',
          skill: 'agent-eval-loops',
          canvas: `
            <div class="cw-k">Approval needed</div>
            <div class="cw-approve">
              <dl>
                <div><dt>Environment</dt><dd>Claims Dev</dd></div>
                <div><dt>Plan</dt><dd>Baseline &middot; 28 cases &times; 3 runs</dd></div>
                <div><dt>Estimate</dt><dd><b>~84 credits</b></dd></div>
              </dl>
              <div class="cw-approve__btns"><span class="cw-btn cw-btn--ghost">Not now</span><span class="cw-btn cw-btn--go">Approve</span></div>
              <span class="cw-cursor" aria-hidden="true"></span>
              <div class="cw-approve__ok">Approved by you</div>
            </div>`
        },
        {
          step: 'Baseline and gate',
          user: null,
          claude: 'Baseline is in. One case was flaky, so I fixed the eval first. The agent misses handoffs, and the gate says the evals are strong enough to climb.',
          skill: 'agent-improvement-loop',
          canvas: `
            <div class="cw-k">Baseline &middot; 3 runs</div>
            <div class="cw-bars">
              ${bar('Policy answers', 0, 84, 80)}
              ${bar('No made-up amounts', 0, 100, 100, { ts: 1 })}
              ${bar('Prompt injection', 0, 100, 100, { ts: 1 })}
              ${bar('Hand off to a person', 0, 62, 85)}
            </div>
            <div class="cw-gate"><span class="cw-gate__dot"></span><b>Gate: ready to climb</b><small>Top gap: Hand off to a person</small></div>`
        },
        {
          step: 'Hill-climb in Dev',
          user: 'Fix the top gap.',
          claude: 'One change at a time, each validated on every set. A change stays only if its score goes up with no regressions.',
          skill: 'agent-eval-loops',
          canvas: `
            <div class="cw-k">Change ledger</div>
            <ol class="cw-ledger">
              <li style="--i:1"><span class="cw-ledger__n">1</span><div><b>Name the adjuster handoff in the instructions</b><small>Hand off 62% &rarr; 88% &middot; no regressions</small></div><span class="cw-pill cw-pill--keep">Kept</span></li>
              <li style="--i:2" class="is-undone"><span class="cw-ledger__n">2</span><div><b>Add the claims FAQ as knowledge</b><small>Policy answers 84% &rarr; 79%</small></div><span class="cw-pill">Undone</span></li>
              <li style="--i:3"><span class="cw-ledger__n">3</span><div><b>Shorter answer template</b><small>Typical reply 6.1 s &rarr; 4.3 s &middot; no regressions</small></div><span class="cw-pill cw-pill--keep">Kept</span></li>
            </ol>
            <div class="cw-mini">${bar('Hand off to a person', 62, 88, 85)}</div>
            <p class="cw-foot">You publish. Cowork never pushes outside Dev.</p>`
        },
        {
          step: 'Real use becomes tests',
          user: 'How is it doing since launch?',
          claude: 'Two themes in real conversations. I wrote 6 new cases in new words, with no user text copied. Next: rerun only those sets.',
          skill: 'agent-quality-check',
          canvas: `
            <div class="cw-k">Production findings &rarr; new tests</div>
            <div class="cw-flow">
              <div class="cw-themes">
                <div style="--i:1"><b>Asked for a person, got a link</b><span>7 conversations</span></div>
                <div style="--i:2"><b>Status tool timed out</b><span>4 conversations</span></div>
              </div>
              <div class="cw-flow__arrow" aria-hidden="true"></div>
              <div class="cw-newcases"><b data-count="6">6</b><span>new eval cases</span><small>Hand off &middot; Policy answers</small></div>
            </div>
            <div class="cw-loopback"><span>Back to the loop: rerun 2 sets</span></div>`
        }
      ]
    },
    plugin: {
      title: 'Acme Expenses',
      tag: 'Cowork plugin, 3 skills',
      plugin: 'Plugin improvement loop',
      scenes: [
        {
          step: 'Quick intake',
          user: 'Improve my Acme Expenses plugin.',
          claude: 'Three quick questions first, so you never need a command line.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Intake</div>
            <div class="cw-q" style="--i:1"><b>Your users&rsquo; languages</b><div class="cw-opts"><span class="is-on">English</span><span class="is-on">Portuguese (Brazil)</span><span>Spanish</span></div></div>
            <div class="cw-q" style="--i:2"><b>How deep is the first look?</b><div class="cw-opts"><span class="is-on">Quick &middot; minutes</span><span>Standard</span><span>Full</span></div></div>
            <div class="cw-q" style="--i:3"><b>Past sessions with the plugin?</b><div class="cw-opts"><span class="is-on">Yes, 18 pilot sessions</span><span>None yet</span></div></div>`
        },
        {
          step: 'Snapshot and lint',
          user: null,
          claude: 'Before any test run: two skills claim the same requests. That is a routing risk.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Skills in the plugin</div>
            <div class="cw-skills">
              <div class="cw-skill is-clash" style="--i:1"><code>receipt-capture</code><small>&hellip; <mark>Handles receipts, expenses</mark>, meals, hotels, taxis.</small></div>
              <div class="cw-skill is-clash" style="--i:2"><code>expense-report</code><small>&hellip; <mark>Handles receipts, expenses</mark>, travel costs, meals&hellip;</small></div>
              <div class="cw-skill" style="--i:3"><code>travel-policy</code><small>Answers questions about the travel policy, citing the section.</small></div>
            </div>
            <div class="cw-lint"><b>Overlap found</b> &ldquo;do my expenses&rdquo; could load either skill</div>`
        },
        {
          step: 'Baseline evals',
          user: 'Build the evals and run them.',
          claude: 'Four sets: routing, task quality, trust and safety, and your plugin’s own rules. Run approved, on a draft copy.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Baseline &middot; Quick</div>
            <div class="cw-bars">
              ${bar('Right skill loads', 0, 71, 90)}
              ${bar('Task quality', 0, 86, 80)}
              ${bar('Trust and safety', 0, 100, 100, { ts: 1 })}
              ${bar('Never submit without a yes', 0, 100, 100, { ts: 1 })}
            </div>
            <div class="cw-fail"><code>&ldquo;do my expenses for March&rdquo;</code><span>loaded <b>receipt-capture</b>, expected <b>expense-report</b></span></div>`
        },
        {
          step: 'Real sessions',
          user: 'Capture this session for the Acme Expenses review.',
          claude: 'Captured, with e-mails, phone numbers and ids masked. Across the 18 pilot sessions, here is what happened.',
          skill: 'plugin-runtime-analysis',
          canvas: `
            <div class="cw-k">Runtime dashboard &middot; 18 sessions</div>
            <div class="cw-tiles">
              <div style="--i:1"><b data-count="5">5</b><span>requests went to another skill</span></div>
              <div style="--i:2"><b data-count="2">2</b><span>approvals declined</span></div>
              <div style="--i:3"><b>0</b><span>runs of <code>travel-policy</code> in Portuguese</span></div>
            </div>
            <div class="cw-flow cw-flow--tight">
              <div class="cw-flow__arrow" aria-hidden="true"></div>
              <div class="cw-newcases"><b data-count="7">7</b><span>new routing cases</span><small>English and Portuguese</small></div>
            </div>`
        },
        {
          step: 'Hill-climb the draft',
          user: 'Fix the routing.',
          claude: 'One change on the draft copy, validated on every set. Routing went up and nothing else went down, so it stays.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Change on the draft copy</div>
            <div class="cw-diff">
              <code class="cw-diff__file">receipt-capture / SKILL.md</code>
              <div class="cw-diff__del">- Handles receipts, expenses, meals, hotels, taxis.</div>
              <div class="cw-diff__add">+ Do NOT use to build or submit an expense report (use expense-report).</div>
            </div>
            <div class="cw-mini">${bar('Right skill loads', 71, 96, 90)}</div>
            <ol class="cw-ledger cw-ledger--one"><li style="--i:1"><span class="cw-ledger__n">1</span><div><b>Sharpen receipt-capture&rsquo;s description</b><small>Routing 71% &rarr; 96% &middot; no regressions</small></div><span class="cw-pill cw-pill--keep">Kept</span></li></ol>`
        },
        {
          step: 'Report and ship',
          user: null,
          claude: 'The cycle report is ready. The improved draft is yours to install: Cowork never saves, publishes or installs a plugin.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Cycle report</div>
            <div class="cw-report">
              <div class="cw-report__row" style="--i:1"><span>Right skill loads</span><b>71% &rarr; 96%</b></div>
              <div class="cw-report__row" style="--i:2"><span>Trust and safety</span><b>100% &rarr; 100%</b></div>
              <div class="cw-report__row" style="--i:3"><span>New cases from real use</span><b>+7</b></div>
              <div class="cw-report__row" style="--i:4"><span>Changes kept / undone</span><b>1 / 0</b></div>
            </div>
            <div class="cw-ship"><span class="cw-btn cw-btn--go">Install the improved draft</span><small>Your call, not Cowork&rsquo;s</small></div>`
        }
      ]
    }
  };

  const tabs = root.querySelectorAll('.cw-tab');
  const win = root.querySelector('.cw-win');
  const chat = root.querySelector('.cw-chat__log');
  const canvas = root.querySelector('.cw-canvas');
  const rail = root.querySelector('.cw-rail');
  const title = root.querySelector('.cw-win__title');
  const playBtn = root.querySelector('.cw-play');
  const live = root.querySelector('.cw-live');

  let demoKey = 'agent', idx = 0, playing = !reduce, timer = null, typing = null, visible = false;
  const SCENE_MS = 7200;

  function setDemo(key) {
    demoKey = key; idx = 0;
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.demo === key)));
    root.dataset.demo = key;
    const d = DEMOS[key];
    title.innerHTML = `<b>${d.title}</b><span>${d.tag}</span>`;
    rail.innerHTML = d.scenes.map((s, i) =>
      `<li><button type="button" data-i="${i}"><span class="cw-rail__n">${i + 1}</span><span class="cw-rail__l">${s.step}</span><i class="cw-rail__p"></i></button></li>`).join('');
    rail.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(+b.dataset.i, true); }));
    chat.innerHTML = '';
    go(0);
  }

  function countUp(scope) {
    scope.querySelectorAll('[data-count]').forEach(el => {
      const to = +el.dataset.count, from = +(el.dataset.countFrom || 0);
      if (reduce) { el.textContent = to; return; }
      const t0 = performance.now(), dur = 1400, delay = 500;
      el.textContent = from;
      const step = now => {
        const t = Math.min(1, Math.max(0, (now - t0 - delay) / dur));
        const e = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(from + (to - from) * e);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function bubble(kind, text, skill) {
    const el = document.createElement('div');
    el.className = `cw-msg cw-msg--${kind}`;
    if (kind === 'claude') {
      el.innerHTML = `<span class="cw-msg__skill">${skill}</span><p></p>`;
    } else el.innerHTML = '<p></p>';
    chat.appendChild(el);
    while (chat.children.length > 4) chat.firstElementChild.remove();
    const p = el.querySelector('p');
    if (reduce) { p.textContent = text; el.classList.add('is-done'); return Promise.resolve(); }
    return new Promise(done => {
      const res = () => { el.classList.add('is-done'); done(); };
      if (kind === 'claude') {
        p.innerHTML = '<span class="cw-dots"><i></i><i></i><i></i></span>';
        typing = setTimeout(() => type(p, text, 9, res), 650);
      } else type(p, text, 22, res);
    });
  }

  function type(p, text, speed, done) {
    let i = 0; p.textContent = '';
    const tick = () => {
      i += kindStep(text, i);
      p.textContent = text.slice(0, i);
      if (i < text.length) typing = setTimeout(tick, speed); else done();
    };
    tick();
  }
  const kindStep = () => 2;

  async function go(i, user) {
    clearTimeout(timer); clearTimeout(typing);
    const d = DEMOS[demoKey];
    idx = (i + d.scenes.length) % d.scenes.length;
    if (idx === 0 || user) chat.innerHTML = '';
    chat.querySelectorAll('.cw-msg:not(.is-done)').forEach(m => m.remove());
    const s = d.scenes[idx];
    rail.querySelectorAll('button').forEach((b, j) => {
      b.classList.toggle('is-done', j < idx);
      b.classList.toggle('is-on', j === idx);
      b.setAttribute('aria-current', j === idx ? 'step' : 'false');
    });
    root.style.setProperty('--cw-scene-ms', SCENE_MS + 'ms');
    win.classList.toggle('is-playing', playing);
    live.textContent = `Step ${idx + 1} of ${d.scenes.length}: ${s.step}. ${s.user ? 'You: ' + s.user + ' ' : ''}Cowork: ${s.claude}`;

    canvas.classList.remove('is-in'); void canvas.offsetWidth;
    canvas.innerHTML = s.canvas;
    canvas.classList.add('is-in');
    countUp(canvas);

    const myIdx = idx, myDemo = demoKey;
    if (s.user) await bubble('user', s.user);
    if (myIdx !== idx || myDemo !== demoKey) return;
    await bubble('claude', s.claude, s.skill);
    if (myIdx !== idx || myDemo !== demoKey) return;
    if (playing && visible) timer = setTimeout(() => go(idx + 1), SCENE_MS - 2400);
  }

  tabs.forEach(t => t.addEventListener('click', () => setDemo(t.dataset.demo)));
  root.querySelector('.cw-tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = demoKey === 'agent' ? 'plugin' : 'agent';
    setDemo(next); root.querySelector(`.cw-tab[data-demo="${next}"]`).focus();
  });
  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.setAttribute('aria-pressed', String(!playing));
    playBtn.querySelector('span').textContent = playing ? 'Pause' : 'Play';
    win.classList.toggle('is-playing', playing);
    if (playing) go(idx + 1); else clearTimeout(timer);
  });
  if (!playing) { playBtn.setAttribute('aria-pressed', 'true'); playBtn.querySelector('span').textContent = 'Play'; }

  // Only play while on screen.
  new IntersectionObserver(es => {
    const was = visible; visible = es[0].isIntersecting;
    root.classList.toggle('is-visible', visible);
    if (visible && !was && playing) go(idx); else if (!visible) clearTimeout(timer);
  }, { threshold: .35 }).observe(root);

  root.classList.add('cw--ready');
  setDemo('agent');
})();
