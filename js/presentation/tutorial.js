// Condensed 7-step guided English tutorial with Back/Next navigation.
// Covers every interactive UI element with yellow glow highlights:
//   1. Passenger dialogue box (#speech-bubble)
//   2. Top-left Taripa (Fare Matrix) & Salita ng Tsuper (Translations) icons (#side-tabs)
//   3. Fare response choices, yellow "?" hint button & HINTS: x3 counter (#choices, #hud-hint-top)
//   4. BAYAD / SUKLI display & SUKLIAN / SAKTO NA action buttons (#payment-box, #pay-actions)
//   5. Hearts (lives), green→yellow→red Timer Bar & Bottom Route Progress Bar (#status-above-tray, #bottom-route-bar)
//   6. Interactive Money Tray (clickable bills & coins + UNDO / CLEAR) (#tray-box)
//   7. Press SUKLIAN to give change & start driving (#btn-suklian)

const $ = (id) => document.getElementById(id);

const STEPS = [
  {
    targets: ['speech-bubble'],
    title: 'Step 1 of 7: Passenger Dialogue',
    text: 'Welcome, Tsuper! Passengers speak in Filipino here—saying how many are riding, their stop, and either asking "Magkano po?" (How much?) or paying "Bayad po!". Right now, this passenger asks: "Magkano po papuntang Jollibee?"',
    btn: 'Next →',
  },
  {
    targets: ['side-tabs'],
    title: 'Step 2 of 7: Taripa & Salita ng Tsuper',
    text: 'Click the top-left icons anytime: Taripa (left) opens the Fare Matrix—Terminal to Jollibee is ₱10 (multiply for 2+ riders)—and Salita ng Tsuper (right) translates Filipino number words like "Diyes" (₱10) and "Bente" (₱20).',
    btn: 'Next →',
    onLeave: (play) => { if (play.panel) play.setDrawer(null, false); },
  },
  {
    targets: ['choices', 'hud-hint-top'],
    title: 'Step 3 of 7: Answer Fare & Use Hints',
    text: 'Pick the Filipino word for ₱10 ("DIYES") below the bubble! Need help? Click the yellow "?" button (your HINTS: x3 counter is next to MENU) to reveal exact peso numbers for 5 seconds.',
    waitEvent: 'answer',
    check: () => true,
    alreadyMet: (play) => play.run?.phase === 'paying',
  },
  {
    targets: ['payment-box', 'pay-actions'],
    title: 'Step 4 of 7: BAYAD / SUKLI & Action Buttons',
    text: 'Now the passenger pays "Bente" (₱20)! BAYAD shows 20 and SUKLI shows your change (₱20 − ₱10 = ₱10 needed). Press green SUKLIAN to hand over change, or gray SAKTO NA when payment is exact (₱0 change).',
    btn: 'Next →',
  },
  {
    targets: ['status-above-tray', 'bottom-route-bar'],
    title: 'Step 5 of 7: Hearts, Timer & Route Bar',
    text: 'Above the money tray are your Hearts (lives) and green Timer Bar (Green → Yellow → Red). At the bottom, your mini jeepney tracks your Route to each stop. Wrong change or timeouts cost 1 heart—but hearts are safe in Tutorial!',
    btn: 'Next →',
  },
  {
    targets: ['tray-box'],
    title: 'Step 6 of 7: Interactive Money Tray, UNDO & CLEAR',
    text: 'The money tray is interactive—NOT background decor! Click bills (₱50, ₱100) or coins (₱1–₱20) to add change, and use UNDO / CLEAR on its right if you go over. Click ₱10 in coins now until SUKLI shows 10!',
    waitEvent: 'change',
    check: (total) => total === 1000,
    alreadyMet: (play) => play.run?.givenTotal === 1000,
  },
  {
    targets: ['btn-suklian'],
    title: 'Step 7 of 7: Press SUKLIAN to Drive!',
    text: '₱10 change is ready! Click the green SUKLIAN button to hand over the change and start driving toward Jollibee. Keep practicing with upcoming passengers until you reach Palengke!',
    waitEvent: 'submit',
    check: (res) => res && res.correct,
  },
];

export class TutorialGuide {
  constructor(play, bus, { onSkip } = {}) {
    this.play = play;
    this.bus = bus;
    this.onSkip = onSkip;
    this.idx = 0;
    this.unsub = null;
    this.highlighted = [];
  }

  start() {
    $('tutorial-bar').hidden = false;
    const prevBtn = $('tut-prev');
    if (prevBtn) {
      prevBtn.onclick = () => {
        this.play?.sfx?.('tap');
        this.prev();
      };
    }
    $('tut-next').onclick = () => {
      this.play?.sfx?.('tap');
      this.next();
    };
    $('tut-skip').onclick = () => {
      this.play?.sfx?.('tap');
      this.stop();
      this.onSkip?.();
    };
    this.unsub = this.bus.on((ev, data) => this.onEvent(ev, data));
    this.showStep(0);
  }

  stop() {
    this.clearHighlight();
    const bar = $('tutorial-bar');
    if (bar) {
      bar.hidden = true;
      bar.classList.remove('drawer-avoid');
    }
    if (this.unsub) { this.unsub(); this.unsub = null; }
  }

  clearHighlight() {
    for (const el of this.highlighted) {
      el.classList.remove('tut-highlight');
    }
    this.highlighted = [];
  }

  showStep(i, { fromBack = false } = {}) {
    this.clearHighlight();
    this.idx = Math.max(0, i);
    const step = STEPS[this.idx];
    if (!step) {
      this.stop();
      return;
    }

    if (step.onEnter) step.onEnter(this.play);

    const metAlready = !!(step.alreadyMet && step.alreadyMet(this.play));
    // Auto-advance only when moving forward; allow Back navigation to review completed steps freely
    if (metAlready && !fromBack) {
      this.showStep(this.idx + 1);
      return;
    }

    const bar = $('tutorial-bar');
    if (bar) {
      bar.classList.toggle('drawer-avoid', !!step.avoidDrawer || !!this.play.panel);
    }

    const ids = step.targets || (step.target ? [step.target] : []);
    for (const id of ids) {
      const el = $(id);
      if (el) {
        el.classList.add('tut-highlight');
        this.highlighted.push(el);
      }
    }

    $('tut-title').textContent = step.title;
    $('tut-text').textContent = step.text;

    const prevBtn = $('tut-prev');
    if (prevBtn) {
      prevBtn.hidden = this.idx <= 0;
    }

    const nextBtn = $('tut-next');
    if (step.btn || metAlready) {
      nextBtn.hidden = false;
      nextBtn.textContent = step.btn || 'Next →';
    } else {
      nextBtn.hidden = true;
    }
  }

  prev() {
    if (this.idx <= 0) return;
    const step = STEPS[this.idx];
    if (step?.onLeave) step.onLeave(this.play);
    this.showStep(this.idx - 1, { fromBack: true });
  }

  next() {
    const step = STEPS[this.idx];
    if (step?.onLeave) step.onLeave(this.play);
    if (step?.onNext) step.onNext(this.play);
    this.showStep(this.idx + 1);
  }

  onEvent(ev, data) {
    const bar = $('tutorial-bar');
    const step = STEPS[this.idx];
    if (bar && ev === 'drawer') {
      bar.classList.toggle('drawer-avoid', !!step?.avoidDrawer || !!data);
    }
    if (!step) return;
    if (step.waitEvent === ev && (!step.check || step.check(data))) {
      this.showStep(this.idx + 1);
      return;
    }
    // If the player answered the fare question early (on Step 1 or 2), jump smoothly to Step 4
    if (ev === 'answer' && this.idx < 3) {
      this.showStep(3);
    }
  }
}
