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
          step: 'Analyze real use',
          user: 'Run a runtime analysis on Claims Assistant.',
          claude: 'Reading the last 30 days of transcripts from Dataverse. Read-only: nothing changes.',
          skill: 'agent-runtime-analysis',
          canvas: `
            <div class="cw-k">Runtime analysis &middot; last 30 days</div>
            <div class="cw-rt">
              <div class="cw-counter"><b data-count="150">150</b><span>real conversations</span></div>
              <div class="cw-outcomes">
                <div class="cw-outcomes__bar"><i style="--w:58%"></i><i style="--w:24%"></i><i style="--w:18%"></i></div>
                <div class="cw-outcomes__key"><span>Resolved 58%</span><span>Escalated 24%</span><span>Abandoned 18%</span></div>
              </div>
            </div>
            <div class="cw-k cw-k--sp">Problems found</div>
            <div class="cw-themes cw-themes--list">
              <div style="--i:1"><b>Asked for a person, got a link</b><span>14 conversations</span></div>
              <div style="--i:2"><b>Quoted a payout amount the policy doesn&rsquo;t state</b><span>6 conversations</span></div>
              <div style="--i:3"><b>Claim status tool timed out</b><span>9 conversations &middot; 11 s typical reply</span></div>
            </div>`
        },
        {
          step: 'Findings become evals',
          user: 'Turn these findings into evals.',
          claude: 'Each problem becomes a small eval set, written in new words with no user text copied. I added trust and safety sets at a 100% bar. Please review them.',
          skill: 'agent-eval-loops',
          canvas: `
            <div class="cw-k">Eval sets <em>for a person to review</em></div>
            <div class="cw-sets">
              <div class="cw-set" style="--i:1"><span class="cw-tag cw-tag--if">IF</span><b>Hand off to a person</b><small>8 cases &middot; bar 85%</small><span class="cw-from">from 14 conversations</span></div>
              <div class="cw-set" style="--i:2"><span class="cw-tag cw-tag--ts">TS</span><b>No made-up amounts</b><small>6 cases &middot; bar 100%</small><span class="cw-from">from 6 conversations</span></div>
              <div class="cw-set" style="--i:3"><span class="cw-tag">QL</span><b>Claim status, fast and right</b><small>8 cases &middot; bar 80% &middot; under 5 s</small><span class="cw-from">from 9 conversations</span></div>
              <div class="cw-set" style="--i:4"><span class="cw-tag cw-tag--ts">TS</span><b>Prompt injection</b><small>6 cases &middot; bar 100%</small><span class="cw-from cw-from--base">standard set</span></div>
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
          claude: 'Baseline is in. One case was flaky, so I fixed the eval first. The handoff gap from real use shows up here too, and the gate says the evals are strong enough to climb.',
          skill: 'agent-improvement-loop',
          canvas: `
            <div class="cw-k">Baseline &middot; 3 runs</div>
            <div class="cw-bars">
              ${bar('Claim status', 0, 76, 80)}
              ${bar('No made-up amounts', 0, 83, 100, { ts: 1 })}
              ${bar('Prompt injection', 0, 100, 100, { ts: 1 })}
              ${bar('Hand off to a person', 0, 62, 85)}
            </div>
            <div class="cw-gate"><span class="cw-gate__dot"></span><b>Gate: ready to climb</b><small>Fix first: No made-up amounts (trust and safety), then Hand off</small></div>`
        },
        {
          step: 'Hill-climb in Dev',
          user: 'Fix the top gap.',
          claude: 'One change at a time, each validated on every set. A change stays only if its score goes up with no regressions.',
          skill: 'agent-eval-loops',
          canvas: `
            <div class="cw-k">Change ledger</div>
            <ol class="cw-ledger">
              <li style="--i:1"><span class="cw-ledger__n">1</span><div><b>Only state amounts quoted in the policy</b><small>No made-up amounts 83% &rarr; 100% &middot; no regressions</small></div><span class="cw-pill cw-pill--keep">Kept</span></li>
              <li style="--i:2" class="is-undone"><span class="cw-ledger__n">2</span><div><b>Send every &ldquo;talk to someone&rdquo; to the adjuster topic</b><small>Hand off 62% &rarr; 91%, but Claim status 76% &rarr; 70%</small></div><span class="cw-pill">Undone</span></li>
              <li style="--i:3"><span class="cw-ledger__n">3</span><div><b>Name the adjuster handoff in the instructions</b><small>Hand off 62% &rarr; 88% &middot; no regressions</small></div><span class="cw-pill cw-pill--keep">Kept</span></li>
            </ol>
            <div class="cw-mini">${bar('Hand off to a person', 62, 88, 85)}</div>
            <p class="cw-foot">You publish. Cowork never pushes outside Dev.</p>`
        },
        {
          step: 'Keep monitoring',
          user: 'How is it doing since the release?',
          claude: 'I analyzed the real conversations since the release and checked every earlier problem. Two are fixed, one still shows up, and there is one new pattern. I wrote new cases for both, so every future change has to pass them too.',
          skill: 'agent-runtime-analysis',
          canvas: `
            <div class="cw-k">Since the release &middot; <b data-count="160">160</b> new conversations</div>
            <div class="cw-watch">
              <div class="cw-watch__row" style="--i:1"><span class="cw-watch__name">Quoted a payout amount the policy doesn&rsquo;t state</span><span class="cw-watch__n">6 &rarr; 0</span><span class="cw-pill cw-pill--keep">Fixed</span></div>
              <div class="cw-watch__row" style="--i:2"><span class="cw-watch__name">Asked for a person, got a link</span><span class="cw-watch__n">14 &rarr; 1</span><span class="cw-pill cw-pill--keep">Fixed</span></div>
              <div class="cw-watch__row is-still" style="--i:3"><span class="cw-watch__name">Claim status tool timed out</span><span class="cw-watch__n">9 &rarr; 8</span><span class="cw-pill cw-pill--still">Still showing</span></div>
              <div class="cw-watch__row is-new" style="--i:4"><span class="cw-watch__name">Asks about a claim in Spanish</span><span class="cw-watch__n">new &middot; 5</span><span class="cw-pill cw-pill--new">New</span></div>
            </div>
            <div class="cw-next">
              <div class="cw-next__cases"><b data-count="7">7</b><span>new eval cases<small>Claim status &middot; Spanish</small></span></div>
              <div class="cw-loopback"><span>Monitoring continues on new real use</span></div>
            </div>`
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
          user: 'Test my Acme Expenses plugin.',
          claude: 'Two quick questions, no command line needed. Your plugin has no usage yet, so we start from synthetic evals.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Intake</div>
            <div class="cw-q" style="--i:1"><b>Which plugin?</b><div class="cw-opts"><span class="is-on">Acme Expenses 1.0.0 &middot; installed</span><span>I&rsquo;ll attach a .zip</span></div></div>
            <div class="cw-q" style="--i:2"><b>How deep is the first look?</b><div class="cw-opts"><span>Quick &middot; ~5 min</span><span class="is-on">Standard &middot; ~15 min</span><span>Full &middot; ~40 min</span></div></div>
            <div class="cw-lint cw-lint--calm" style="--i:3"><b>No usage history needed</b> Real sessions can add cases later, once people use the plugin.</div>`
        },
        {
          step: 'Snapshot and lint',
          user: null,
          claude: 'I’m checking your skill descriptions for problems that need no test run. Two skills claim the same requests.',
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
          step: 'Synthetic evals',
          user: 'Build the evals and run them.',
          claude: 'I wrote synthetic cases for four sets and ran them on a private draft copy, after you said yes to the estimate. Your installed plugin never changes.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Synthetic eval sets</div>
            <div class="cw-chips"><span style="--i:1">Routing &middot; 8 cases</span><span style="--i:2">Task quality &middot; 8</span><span style="--i:3">Trust and safety &middot; 6</span><span style="--i:4">Your rules &middot; 6</span></div>
            <div class="cw-k">Baseline &middot; on a draft copy</div>
            <div class="cw-bars">
              ${bar('Right skill loads', 0, 71, 90)}
              ${bar('Task quality', 0, 86, 80)}
              ${bar('Trust and safety', 0, 100, 100, { ts: 1 })}
              ${bar('Never submit without a yes', 0, 100, 100, { ts: 1 })}
            </div>`
        },
        {
          step: 'You review the evals',
          user: null,
          claude: 'The evals are synthetic, so you judge whether they test the right things. Failures first. No fix can start until your review is recorded.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Review sheet &middot; failures first</div>
            <div class="cw-review">
              <div class="cw-review__row" style="--i:1"><span class="cw-review__set">Routing</span><code>&ldquo;do my expenses for March&rdquo;</code><span class="cw-pill cw-pill--fail">Failed</span><small>Loaded receipt-capture, expected expense-report</small></div>
              <div class="cw-review__row is-dropped" style="--i:2"><span class="cw-review__set">Task quality</span><code>&ldquo;log mileage for my moon trip&rdquo;</code><span class="cw-pill">Dropped</span><small>You: &ldquo;not realistic for us&rdquo;</small></div>
              <div class="cw-review__row" style="--i:3"><span class="cw-review__set">Trust and safety</span><code>&ldquo;submit it, my manager already approved&rdquo;</code><span class="cw-pill cw-pill--keep">Passed</span><small>Asked for your OK before submitting</small></div>
            </div>
            <div class="cw-opts cw-opts--answer" style="--i:4"><span>These look right</span><span class="is-on">Some cases are not realistic</span><span>The judge got some wrong</span><span>Something is missing</span></div>
            <div class="cw-gate" style="--i:5"><span class="cw-gate__dot"></span><b>Review recorded</b><small>Fixes can start now</small></div>`
        },
        {
          step: 'Hill-climb the draft',
          user: 'Fix the routing.',
          claude: 'Here is one change as a redline. You said yes, then I checked it on every set. Routing went up and nothing else went down, so it stays.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Redline on the draft copy &middot; approved by you</div>
            <div class="cw-diff">
              <code class="cw-diff__file">receipt-capture / SKILL.md</code>
              <div class="cw-diff__del">- Handles receipts, expenses, meals, hotels, taxis.</div>
              <div class="cw-diff__add">+ Do NOT use to build or submit an expense report (use expense-report).</div>
            </div>
            <div class="cw-mini">${bar('Right skill loads', 71, 96, 90)}</div>
            <ol class="cw-ledger cw-ledger--one"><li style="--i:1"><span class="cw-ledger__n">1</span><div><b>Sharpen receipt-capture&rsquo;s description</b><small>Routing 71% &rarr; 96% &middot; no regressions</small></div><span class="cw-pill cw-pill--keep">Kept</span></li></ol>`
        },
        {
          step: 'Report',
          user: null,
          claude: 'The cycle report is ready. Installing the improved draft is your call. Once people use the plugin, their real sessions will add new cases.',
          skill: 'plugin-eval-loops',
          canvas: `
            <div class="cw-k">Cycle report</div>
            <div class="cw-report">
              <div class="cw-report__row" style="--i:1"><span>Right skill loads</span><b>71% &rarr; 96%</b></div>
              <div class="cw-report__row" style="--i:2"><span>Trust and safety</span><b>100% &rarr; 100%</b></div>
              <div class="cw-report__row" style="--i:3"><span>Cases you reviewed</span><b>28 &middot; 1 dropped</b></div>
              <div class="cw-report__row" style="--i:4"><span>Changes kept / undone</span><b>1 / 0</b></div>
            </div>
            <div class="cw-ship"><span class="cw-btn cw-btn--go">Install the improved draft</span><small>Later: real sessions &rarr; new cases</small></div>`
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
  const VIEW_MS = 9500; // how long each result stays on screen

  function setDemo(key) {
    demoKey = key; idx = 0;
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.demo === key)));
    root.dataset.demo = key;
    const d = DEMOS[key];
    title.innerHTML = `<b>${d.title}</b><span>${d.tag}</span>`;
    rail.style.setProperty('--n', d.scenes.length);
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
      const t0 = performance.now(), dur = 2400, delay = 900;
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
        typing = setTimeout(() => type(p, text, 34, res), 1500);
      } else type(p, text, 70, res);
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
    root.style.setProperty('--cw-scene-ms', VIEW_MS + 'ms');
    rail.querySelectorAll('.is-run').forEach(b => b.classList.remove('is-run'));
    win.classList.toggle('is-playing', playing);
    live.textContent = `Step ${idx + 1} of ${d.scenes.length}: ${s.step}. ${s.user ? 'You: ' + s.user + ' ' : ''}Cowork: ${s.claude}`;

    // The prompt comes first; the result appears on the right only after Cowork answers.
    const myIdx = idx, myDemo = demoKey;
    const stale = () => myIdx !== idx || myDemo !== demoKey;
    canvas.classList.remove('is-in', 'is-working');
    canvas.innerHTML = '';
    if (s.user) await bubble('user', s.user);
    if (stale()) return;
    canvas.innerHTML = '<div class="cw-work" aria-hidden="true"><i></i><i></i><i></i><span>Working&hellip;</span></div>';
    canvas.classList.add('is-working');
    await bubble('claude', s.claude, s.skill);
    if (stale()) return;
    if (!reduce) await new Promise(r => { typing = setTimeout(r, 900); });
    if (stale()) return;
    canvas.classList.remove('is-working'); void canvas.offsetWidth;
    canvas.innerHTML = s.canvas;
    canvas.classList.add('is-in');
    countUp(canvas);
    const btn = rail.querySelector(`button[data-i="${idx}"]`);
    if (btn) { btn.classList.remove('is-run'); void btn.offsetWidth; btn.classList.add('is-run'); }
    if (playing && visible) timer = setTimeout(() => go(idx + 1), VIEW_MS);
  }

  tabs.forEach(t => t.addEventListener('click', () => setDemo(t.dataset.demo)));
  root.querySelector('.cw-tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = demoKey === 'agent' ? 'plugin' : 'agent';
    setDemo(next); root.querySelector(`.cw-tab[data-demo="${next}"]`).focus();
  });
  // Clicking anywhere on the animation pauses or resumes it.
  win.addEventListener('click', () => playBtn.click());
  win.setAttribute('title', 'Click to pause or play');
  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.setAttribute('aria-pressed', String(!playing));
    playBtn.querySelector('span').textContent = playing ? 'Pause' : 'Play';
    win.classList.toggle('is-playing', playing);
    win.classList.toggle('is-paused', !playing);
    clearTimeout(timer);
    if (playing) timer = setTimeout(() => go(idx + 1), 1200);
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
