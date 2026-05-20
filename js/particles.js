/* ================================================================
   particles.js — Google Antigravity-inspired Particle System
   ================================================================ */

class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: -9999, y: -9999 };
        this.animationId = null;
        this.isActive = false;

        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Track mouse across the whole document for better effect
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        document.addEventListener('mouseleave', () => {
            this.mouse.x = -9999;
            this.mouse.y = -9999;
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles(count) {
        const numParticles = count || Math.min(100, Math.floor((this.canvas.width * this.canvas.height) / 12000));
        this.particles = [];

        const colors = ['#00ff88', '#00d4ff', '#a855f7', '#ffffff'];

        for (let i = 0; i < numParticles; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4 - 0.15, // subtle upward drift
                size: Math.random() * 2.5 + 0.5,
                opacity: Math.random() * 0.4 + 0.1,
                baseOpacity: 0,
                color,
                type: Math.random() > 0.75 ? 'line' : 'circle',
                phase: Math.random() * Math.PI * 2, // for gentle oscillation
                phaseSpeed: 0.005 + Math.random() * 0.01
            });
            this.particles[i].baseOpacity = this.particles[i].opacity;
        }
    }

    update() {
        const mouseRadius = 180;

        this.particles.forEach(p => {
            // Anti-gravity: push particles away from mouse
            const dx = p.x - this.mouse.x;
            const dy = p.y - this.mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < mouseRadius && dist > 0) {
                const force = (mouseRadius - dist) / mouseRadius;
                const angle = Math.atan2(dy, dx);
                p.vx += Math.cos(angle) * force * 0.6;
                p.vy += Math.sin(angle) * force * 0.6;

                // Glow brighter near mouse
                p.opacity = Math.min(p.baseOpacity + force * 0.4, 0.8);
            } else {
                // Fade back to base opacity
                p.opacity += (p.baseOpacity - p.opacity) * 0.02;
            }

            // Gentle oscillation (float effect)
            p.phase += p.phaseSpeed;
            p.vy += Math.sin(p.phase) * 0.003;
            p.vx += Math.cos(p.phase * 0.7) * 0.001;

            // Apply velocity
            p.x += p.vx;
            p.y += p.vy;

            // Damping
            p.vx *= 0.985;
            p.vy *= 0.985;

            // Wrap around edges
            if (p.x < -20) p.x = this.canvas.width + 20;
            if (p.x > this.canvas.width + 20) p.x = -20;
            if (p.y < -20) p.y = this.canvas.height + 20;
            if (p.y > this.canvas.height + 20) p.y = -20;
        });
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw particles
        this.particles.forEach(p => {
            this.ctx.globalAlpha = p.opacity;

            if (p.type === 'circle') {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fillStyle = p.color;
                this.ctx.fill();
            } else {
                this.ctx.lineWidth = 1;
                this.ctx.strokeStyle = p.color;
                this.ctx.beginPath();
                this.ctx.moveTo(p.x - p.size * 3, p.y);
                this.ctx.lineTo(p.x + p.size * 3, p.y);
                this.ctx.stroke();
            }
        });

        // Draw connections between nearby particles
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const a = this.particles[i];
                const b = this.particles[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const maxDist = 130;

                if (dist < maxDist) {
                    const alpha = 0.06 * (1 - dist / maxDist);
                    this.ctx.globalAlpha = alpha;
                    this.ctx.strokeStyle = a.color;
                    this.ctx.beginPath();
                    this.ctx.moveTo(a.x, a.y);
                    this.ctx.lineTo(b.x, b.y);
                    this.ctx.stroke();
                }
            }
        }

        this.ctx.globalAlpha = 1;
    }

    animate() {
        if (!this.isActive) return;
        this.update();
        this.draw();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    start() {
        if (this.isActive) return;
        this.isActive = true;
        this.resize();
        this.createParticles();
        this.animate();
    }

    stop() {
        this.isActive = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
}


/* ================================================================
   Anti-gravity Tilt Effect for Home Cards
   ================================================================ */

function initTiltEffect() {
    document.querySelectorAll('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -6;
            const rotateY = ((x - centerX) / centerX) * 6;

            card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;

            // Move glow to follow mouse
            const glow = card.querySelector('.card-glow');
            if (glow) {
                const px = (x / rect.width) * 100;
                const py = (y / rect.height) * 100;
                glow.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(0, 255, 136, 0.15) 0%, transparent 60%)`;
                if (card.querySelector('.card-glow-cyan') || card.id === 'homeArtCard') {
                    glow.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(0, 212, 255, 0.15) 0%, transparent 60%)`;
                }
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            const glow = card.querySelector('.card-glow');
            if (glow) {
                glow.style.background = '';
            }
        });
    });
}
