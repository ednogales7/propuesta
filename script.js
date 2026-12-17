// A pool of symbols to generate (Hearts, Roses, Stars)
const particlePool = ["♥️", "🌸", "🌹", "💖", "✨", "❤️‍🔥"];

// 1. GENTLY FLOATING PARTICLES (on the envelope screen while waiting)
const envelope = document.getElementById('envelope');

// Cover settings. The click animation is independent.
const floatingSize = 'clamp(2.375rem, 3.5vw, 2.75rem)';
const floatingIntervalMs = 360;
const floatingDurationMs = 8000;

// Space out consecutive emojis, especially on a narrow phone screen.
let previousX = 30;
function nextStartX() {
    previousX = (previousX + 22 + Math.random() * 32) % 76;
    return previousX;
}

function createFloatingParticle(progress = 0, startX = nextStartX()) {
    if (!envelope || envelope.style.display === 'none') return;

    const particle = document.createElement('div');
    particle.className = 'floating-particle';
    particle.setAttribute('aria-hidden', 'true');
    particle.textContent = particlePool[Math.floor(Math.random() * particlePool.length)];

    // Start at the bottom edge. The existing CSS drifts each emoji to the right.
    particle.style.left = startX + 'vw';
    particle.style.top = '100%';
    particle.style.fontSize = floatingSize;
    particle.style.animationDuration = floatingDurationMs + 'ms';
    particle.style.animationDelay = -(progress * floatingDurationMs) + 'ms';
    particle.style.animationIterationCount = '1';
    particle.addEventListener('animationend', () => particle.remove(), { once: true });
    envelope.appendChild(particle);
}

// Stagger five emojis so the first frame already has movement.
createFloatingParticle(0.77, 8);
createFloatingParticle(0.66, 65);
createFloatingParticle(0.42, 0);
createFloatingParticle(0.28, 68);
createFloatingParticle(0.13, 30);
const floatingInterval = setInterval(createFloatingParticle, floatingIntervalMs);


// 2. THE EXPLOSION (on Click)
envelope.addEventListener('click', function(event) {
    
    // Stop the floating background particles
    clearInterval(floatingInterval);
    document.querySelectorAll('.floating-particle').forEach(p => p.remove());

    // Calculate click location relative to the screen
    const clickX = event.clientX;
    const clickY = event.clientY;

    // A loop to create 60 explosion particles (Hearts/Roses)
    for (let i = 0; i < 60; i++) {
        createExplosionParticle(clickX, clickY);
    }

    // --- Transition Timing (Synchronized with explosion) ---
    
    // Step A: Envelope starts fading immediately (1.5s CSS transition)
    this.style.opacity = '0';
    
    // Step B: Let the 1.2s explosion animation finish before revealing the letter
    setTimeout(() => {
        this.style.display = 'none'; // Completely hide envelope screen
        
        // Step C: Reveal the letter
        const letter = document.getElementById('letter');
        letter.classList.remove('hidden');
        letter.classList.add('fade-in');
    }, 1200); // 1.2 seconds: length of the explosion animation
});

// Helper function to generate an explosion particle at specific coordinates
function createExplosionParticle(x, y) {
    const particle = document.createElement('div');
    particle.className = 'particle-burst';
    particle.innerHTML = particlePool[Math.floor(Math.random() * particlePool.length)];

    // Initial position at click location
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';

    // Set dynamic explosion trajectory and scale variables (CSS properties)
    const angle = Math.random() * Math.PI * 2; // Random direction (circle)
    const distance = 80 + Math.random() * 250; // Random explosion distance

    particle.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
    particle.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
    particle.style.setProperty('--s', 0.5 + Math.random() * 1.5); // Random dynamic scale

    envelope.appendChild(particle);

    // Remove the element after its 1.2-second burst completes
    setTimeout(() => {
        particle.remove();
    }, 1200);
}