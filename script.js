// Navegación móvil
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    
    // Animación del hamburger
    hamburger.classList.toggle('active');
});

// Cerrar menú al hacer click en un enlace
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// Cambiar navbar al hacer scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.padding = '0.5rem 0';
        navbar.style.boxShadow = '0 2px 30px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.padding = '1rem 0';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    }
});

// Animaciones al hacer scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll').forEach(el => {
    observer.observe(el);
});

// ============================================
// JUEGO INTERACTIVO
// ============================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const scoreDisplay = document.getElementById('score');
const levelDisplay = document.getElementById('level');
const livesDisplay = document.getElementById('lives');

// Configurar tamaño del canvas
function resizeCanvas() {
    const container = canvas.parentElement;
    const maxWidth = Math.min(800, container.clientWidth - 40);
    canvas.width = maxWidth;
    canvas.height = 400;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Variables del juego
let gameState = {
    isRunning: false,
    isPaused: false,
    score: 0,
    level: 1,
    lives: 3,
    speed: 2
};

// Canasta del jugador
let basket = {
    x: canvas.width / 2 - 40,
    y: canvas.height - 60,
    width: 80,
    height: 50,
    speed: 8
};

// Items que caen
let fallingItems = [];

// Emojis de comida buena y basura
const goodFood = ['🍎', '🍊', '🍌', '🥕', '🥦', '🌽', '🍇', '🍓', '🍅', '🥬', '🍐', '🍑', '🫐', '🥒'];
const badItems = ['🗑️', '💀', '☠️', '⚠️'];

// Teclas presionadas
const keys = {};

// Event listeners para el teclado
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Event listener para el mouse
canvas.addEventListener('mousemove', (e) => {
    if (gameState.isRunning && !gameState.isPaused) {
        const rect = canvas.getBoundingClientRect();
        basket.x = e.clientX - rect.left - basket.width / 2;
        
        // Mantener la canasta dentro del canvas
        if (basket.x < 0) basket.x = 0;
        if (basket.x + basket.width > canvas.width) {
            basket.x = canvas.width - basket.width;
        }
    }
});

// Crear un item que cae
function createFallingItem() {
    const isGood = Math.random() > 0.2; // 80% chance de ser comida buena
    const items = isGood ? goodFood : badItems;
    const emoji = items[Math.floor(Math.random() * items.length)];
    
    return {
        x: Math.random() * (canvas.width - 40),
        y: -40,
        width: 40,
        height: 40,
        speed: gameState.speed + Math.random() * 2,
        emoji: emoji,
        isGood: isGood
    };
}

// Dibujar la canasta
function drawBasket() {
    // Sombra
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(basket.x + 5, basket.y + 5, basket.width, basket.height);
    
    // Canasta
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(basket.x, basket.y, basket.width, basket.height);
    
    // Detalles de la canasta
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(basket.x + (i * basket.width / 4), basket.y);
        ctx.lineTo(basket.x + (i * basket.width / 4), basket.y + basket.height);
        ctx.stroke();
    }
    
    // Borde
    ctx.strokeStyle = '#4a2f16';
    ctx.lineWidth = 3;
    ctx.strokeRect(basket.x, basket.y, basket.width, basket.height);
    
    // Emoji de canasta
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧺', basket.x + basket.width / 2, basket.y + basket.height / 2);
}

// Dibujar items que caen
function drawFallingItems() {
    fallingItems.forEach(item => {
        // Sombra
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;
        
        // Item
        ctx.font = `${item.height}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.emoji, item.x + item.width / 2, item.y + item.height / 2);
        
        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
    });
}

// Actualizar posiciones
function update() {
    if (!gameState.isRunning || gameState.isPaused) return;
    
    // Mover la canasta con teclado
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        basket.x -= basket.speed;
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        basket.x += basket.speed;
    }
    
    // Mantener la canasta dentro del canvas
    if (basket.x < 0) basket.x = 0;
    if (basket.x + basket.width > canvas.width) {
        basket.x = canvas.width - basket.width;
    }
    
    // Mover items
    fallingItems.forEach((item, index) => {
        item.y += item.speed;
        
        // Detectar colisión con la canasta
        if (item.y + item.height >= basket.y &&
            item.y <= basket.y + basket.height &&
            item.x + item.width >= basket.x &&
            item.x <= basket.x + basket.width) {
            
            if (item.isGood) {
                gameState.score += 10;
                playSound('collect');
            } else {
                gameState.lives--;
                playSound('lose');
                if (gameState.lives <= 0) {
                    gameOver();
                }
            }
            
            fallingItems.splice(index, 1);
            updateDisplay();
        }
        
        // Eliminar items que salen del canvas
        if (item.y > canvas.height) {
            fallingItems.splice(index, 1);
        }
    });
    
    // Aumentar nivel
    if (gameState.score >= gameState.level * 50) {
        gameState.level++;
        gameState.speed += 0.5;
        levelDisplay.textContent = gameState.level;
        playSound('levelup');
    }
    
    // Crear nuevos items
    if (Math.random() < 0.02 + gameState.level * 0.005) {
        fallingItems.push(createFallingItem());
    }
}

// Dibujar todo
function draw() {
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar fondo con gradiente
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar nubes
    drawClouds();
    
    // Dibujar suelo
    ctx.fillStyle = '#8BC34A';
    ctx.fillRect(0, canvas.height - 40, canvas.width, 40);
    
    // Dibujar elementos del juego
    drawFallingItems();
    drawBasket();
    
    // Mensaje de pausa
    if (gameState.isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Poppins';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSA', canvas.width / 2, canvas.height / 2);
    }
}

// Dibujar nubes decorativas
function drawClouds() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    
    // Nube 1
    ctx.beginPath();
    ctx.arc(100, 80, 30, 0, Math.PI * 2);
    ctx.arc(140, 80, 40, 0, Math.PI * 2);
    ctx.arc(180, 80, 30, 0, Math.PI * 2);
    ctx.fill();
    
    // Nube 2
    ctx.beginPath();
    ctx.arc(canvas.width - 150, 120, 35, 0, Math.PI * 2);
    ctx.arc(canvas.width - 110, 120, 45, 0, Math.PI * 2);
    ctx.arc(canvas.width - 70, 120, 35, 0, Math.PI * 2);
    ctx.fill();
}

// Loop del juego
function gameLoop() {
    update();
    draw();
    
    if (gameState.isRunning) {
        requestAnimationFrame(gameLoop);
    }
}

// Actualizar display
function updateDisplay() {
    scoreDisplay.textContent = gameState.score;
    levelDisplay.textContent = gameState.level;
    
    let heartsText = '';
    for (let i = 0; i < gameState.lives; i++) {
        heartsText += '❤️';
    }
    livesDisplay.textContent = heartsText;
}

// Sonidos del juego (simulados con feedback visual)
function playSound(type) {
    // En un proyecto real, aquí irían sonidos reales
    // Por ahora, damos feedback visual
    switch(type) {
        case 'collect':
            canvas.style.filter = 'brightness(1.2)';
            setTimeout(() => canvas.style.filter = 'brightness(1)', 100);
            break;
        case 'lose':
            canvas.style.filter = 'brightness(0.5)';
            setTimeout(() => canvas.style.filter = 'brightness(1)', 200);
            break;
        case 'levelup':
            canvas.style.filter = 'hue-rotate(180deg)';
            setTimeout(() => canvas.style.filter = 'hue-rotate(0deg)', 500);
            break;
    }
}

// Iniciar juego
function startGame() {
    if (!gameState.isRunning) {
        gameState.isRunning = true;
        gameState.isPaused = false;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        gameLoop();
    }
}

// Pausar juego
function pauseGame() {
    gameState.isPaused = !gameState.isPaused;
    pauseBtn.textContent = gameState.isPaused ? 'Reanudar' : 'Pausar';
}

// Reiniciar juego
function restartGame() {
    gameState = {
        isRunning: true,
        isPaused: false,
        score: 0,
        level: 1,
        lives: 3,
        speed: 2
    };
    
    basket.x = canvas.width / 2 - 40;
    fallingItems = [];
    
    updateDisplay();
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    pauseBtn.textContent = 'Pausar';
    
    gameLoop();
}

// Game Over
function gameOver() {
    gameState.isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    // Mostrar mensaje de game over
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = 'bold 48px Poppins';
    ctx.textAlign = 'center';
    ctx.fillText('¡JUEGO TERMINADO!', canvas.width / 2, canvas.height / 2 - 40);
    
    ctx.font = '24px Poppins';
    ctx.fillText(`Puntuación Final: ${gameState.score}`, canvas.width / 2, canvas.height / 2 + 10);
    ctx.fillText(`Nivel Alcanzado: ${gameState.level}`, canvas.width / 2, canvas.height / 2 + 50);
    
    // Mensaje motivacional
    let message = '';
    if (gameState.score < 50) {
        message = '¡Sigue intentando! 💪';
    } else if (gameState.score < 150) {
        message = '¡Buen trabajo! 👍';
    } else if (gameState.score < 300) {
        message = '¡Excelente! 🌟';
    } else {
        message = '¡Eres increíble! 🏆';
    }
    
    ctx.font = '20px Poppins';
    ctx.fillText(message, canvas.width / 2, canvas.height / 2 + 90);
}

// Event listeners de los botones
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);

// Inicializar display
updateDisplay();
draw(); // Dibujar el estado inicial

// ============================================
// EFECTOS ADICIONALES
// ============================================

// Efecto de partículas en el hero
function createParticle() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.cssText = `
        position: absolute;
        width: 10px;
        height: 10px;
        background: rgba(255, 255, 255, 0.5);
        border-radius: 50%;
        pointer-events: none;
        left: ${Math.random() * 100}%;
        top: 100%;
        animation: floatUp 4s linear forwards;
    `;
    
    hero.appendChild(particle);
    
    setTimeout(() => particle.remove(), 4000);
}

// Agregar animación de float up al CSS dinámicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        to {
            transform: translateY(-100vh);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Crear partículas periódicamente
setInterval(createParticle, 500);

// Contador animado para las estadísticas
function animateCounter(element, target, duration = 2000) {
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// Observar las tarjetas de información para animar los números
const infoCardsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
            entry.target.classList.add('animated');
            const h4 = entry.target.querySelector('h4');
            const text = h4.textContent;
            const numbers = text.match(/\d+/);
            if (numbers) {
                animateCounter(h4, parseInt(numbers[0]));
            }
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.info-card').forEach(card => {
    infoCardsObserver.observe(card);
});

// Smooth scroll mejorado
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Mensaje de bienvenida en consola
console.log('%c🌾 Bienvenido a Hambre Cero - ODS 2 🌾', 'color: #4CAF50; font-size: 20px; font-weight: bold;');
console.log('%cJuntos podemos construir un mundo sin hambre', 'color: #FF9800; font-size: 14px;');
console.log('%c¡Gracias por visitar nuestra página! 💚', 'color: #4CAF50; font-size: 14px;');
