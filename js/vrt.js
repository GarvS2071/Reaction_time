/* ================================================================
   vrt.js — Visual Reaction Time Test Engine
   ================================================================ */

const VRT = {
    state: 'idle',
    attempts: [],
    maxAttempts: 5,
    startTime: 0,
    timeoutId: null,

    init() {
        this.container = document.getElementById('vrt-container');
        if (!this.container) return;
        this.bindEvents();
    },

    bindEvents() {
        // Start button
        document.getElementById('vrtStartBtn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.startTest();
        });

        // Continue button
        document.getElementById('vrtContinueBtn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.nextAttempt();
        });

        // Restart button
        document.getElementById('vrtRestartBtn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.reset();
        });

        // Click on the full container for waiting/ready/toosoon states
        this.container.addEventListener('click', (e) => {
            // Don't handle if clicking a button
            if (e.target.tagName === 'BUTTON') return;

            switch (this.state) {
                case 'waiting':
                    this.handleTooSoon();
                    break;
                case 'ready':
                    this.handleClick();
                    break;
                case 'toosoon':
                    this.startWaiting();
                    break;
            }
        });
    },

    setState(newState) {
        this.state = newState;
        this.container.setAttribute('data-state', newState);
    },

    startTest() {
        this.attempts = [];
        this.startWaiting();
    },

    startWaiting() {
        this.setState('waiting');
        // Random delay: 2000–5000 ms
        const delay = 2000 + Math.random() * 3000;
        this.timeoutId = setTimeout(() => this.showReady(), delay);
    },

    showReady() {
        this.setState('ready');
        this.startTime = performance.now();
    },

    handleClick() {
        if (this.state !== 'ready') return;
        const reactionTime = Math.round(performance.now() - this.startTime);
        this.attempts.push(reactionTime);
        this.showResult(reactionTime);
    },

    handleTooSoon() {
        if (this.state !== 'waiting') return;
        clearTimeout(this.timeoutId);
        this.timeoutId = null;
        this.setState('toosoon');
    },

    showResult(time) {
        this.setState('result');
        document.getElementById('vrtResultTime').textContent = `${time} ms`;
        document.getElementById('vrtResultLabel').textContent = this.getRatingLabel(time);
        this.updateAttemptDots();

        const continueBtn = document.getElementById('vrtContinueBtn');
        if (this.attempts.length >= this.maxAttempts) {
            continueBtn.textContent = 'See Results';
        } else {
            continueBtn.textContent = `Continue (${this.attempts.length}/${this.maxAttempts})`;
        }
    },

    nextAttempt() {
        if (this.attempts.length >= this.maxAttempts) {
            this.showFinal();
        } else {
            this.startWaiting();
        }
    },

    showFinal() {
        const average = Math.round(
            this.attempts.reduce((a, b) => a + b, 0) / this.attempts.length
        );

        this.setState('final');

        document.getElementById('vrtFinalScore').textContent = `${average} ms`;

        const ratingEl = document.getElementById('vrtFinalRating');
        ratingEl.textContent = this.getRatingLabel(average);
        ratingEl.className = `vrt-final-rating ${this.getRatingClass(average)}`;

        // Show individual attempts
        const attemptsHtml = this.attempts.map((t, i) =>
            `<div class="final-attempt">
                <span class="attempt-num">#${i + 1}</span>
                <span class="attempt-time">${t} ms</span>
            </div>`
        ).join('');
        document.getElementById('vrtFinalAttempts').innerHTML = attemptsHtml;

        // Save to storage
        Storage.saveVRTScore(this.attempts, average);
    },

    updateAttemptDots() {
        const html = Array.from({ length: this.maxAttempts }, (_, i) => {
            if (i < this.attempts.length) {
                return `<span class="attempt-dot completed">${this.attempts[i]}ms</span>`;
            }
            return `<span class="attempt-dot">—</span>`;
        }).join('');
        document.getElementById('vrtAttempts').innerHTML = html;
    },

    getRatingLabel(ms) {
        if (ms < 180) return 'Incredible! 🔥';
        if (ms < 220) return 'Excellent!';
        if (ms < 270) return 'Good';
        if (ms < 330) return 'Average';
        if (ms < 400) return 'Below Average';
        return 'Keep Practicing';
    },

    getRatingClass(ms) {
        if (ms < 180) return 'rating-incredible';
        if (ms < 220) return 'rating-excellent';
        if (ms < 270) return 'rating-good';
        if (ms < 330) return 'rating-average';
        return 'rating-below';
    },

    reset() {
        this.attempts = [];
        if (this.timeoutId) {
            clearTimeout(this.timeoutId);
            this.timeoutId = null;
        }
        document.getElementById('vrtContinueBtn').textContent = 'Continue';
        this.setState('idle');
    }
};
