
document.addEventListener('DOMContentLoaded', function() {
    const gameContainer = document.getElementById('gameContainer');
    const menuItems = document.querySelectorAll('.menu-item');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    const menuBtn = document.getElementById('menuBtn');
    let currentSelection = 0;

    function updateMenuSelection() {
        menuItems.forEach((item, index) => {
            if (index === currentSelection) {
                item.classList.add('active');
                const marioIcon = item.querySelector('.mario-icon');
                const placeholder = item.querySelector('.mario-placeholder');
                if (marioIcon) marioIcon.style.display = 'block';
                if (placeholder) placeholder.style.display = 'none';
            } else {
                item.classList.remove('active');
                const marioIcon = item.querySelector('.mario-icon');
                const placeholder = item.querySelector('.mario-placeholder');
                if (marioIcon) marioIcon.style.display = 'none';
                if (placeholder) placeholder.style.display = 'block';
            }
        });
    }

    let gameState = 'MENU';

    const mario = {
        element: document.getElementById('marioGameSprite'),
        x: 10,
        y: 8,
        width: 5,
        speed: 0.8,
        climbSpeed: 0.5,
        isClimbing: false,
        onLadder: false,
        facingRight: true,
        currentPlatform: 1,
        velocityY: 0,
        isJumping: false,
        jumpStrength: 0.9,
        gravity: 0.08
    };

    const platforms = [
        { id: 1, baseBottom: 5,  slope: 0, xMin: 0, xMax: 100 },
        { id: 2, baseBottom: 22, slope: 0, xMin: 15, xMax: 100 },
        { id: 3, baseBottom: 39, slope: 0, xMin: 0, xMax: 85 },
        { id: 4, baseBottom: 56, slope: 0, xMin: 15, xMax: 100 },
        { id: 5, baseBottom: 73, slope: 0, xMin: 0, xMax: 85 },
        { id: 6, baseBottom: 90, slope: 0, xMin: 20, xMax: 80 }
    ];

    const ladders = [
        { id: 1, bottomP: 1, topP: 2, x: 85, width: 4 },
        { id: 2, bottomP: 2, topP: 3, x: 15, width: 4 },
        { id: 3, bottomP: 3, topP: 4, x: 70, width: 4 },
        { id: 4, bottomP: 4, topP: 5, x: 30, width: 4 },
        { id: 5, bottomP: 5, topP: 6, x: 50, width: 4 }
    ];

    const keys = {
        ArrowUp: false,
        ArrowDown: false,
        ArrowLeft: false,
        ArrowRight: false,
        Space: false
    };

    document.addEventListener('keydown', (e) => {
        if (keys.hasOwnProperty(e.code)) {
            keys[e.code] = true;
        }
        if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
    });

    document.addEventListener('keyup', (e) => {
        if (keys.hasOwnProperty(e.code)) {
            keys[e.code] = false;
        }
    });

    function updateMario() {
        const el = mario.element;
        const icon = el.querySelector('.mario-game-icon');
        let dx = 0;
        let dy = 0;
        let moving = false;

        if (keys.ArrowLeft) {
            dx = -mario.speed;
            mario.facingRight = false;
            moving = true;
        } else if (keys.ArrowRight) {
            dx = mario.speed;
            mario.facingRight = true;
            moving = true;
        }

        if (keys.ArrowUp) {
            dy = mario.climbSpeed;
            moving = true;
        } else if (keys.ArrowDown) {
            dy = -mario.climbSpeed;
            moving = true;
        }

        if (keys.Space && !mario.isJumping && !mario.isClimbing && mario.currentPlatform !== null) {
            mario.isJumping = true;
            mario.velocityY = mario.jumpStrength;
        }


        const ladder = getCollidingLadder(mario.x);

        if (ladder) {
            if ((keys.ArrowUp || keys.ArrowDown) && !mario.isJumping) {
                mario.isClimbing = true;
                if (Math.abs(mario.x - ladder.x) < 2) {
                    mario.x = ladder.x;
                }
            }
        } else {
            mario.isClimbing = false;
        }

        if (mario.isClimbing && ladder) {
            mario.y += dy;
            mario.x = ladder.x;

            const botPlat = platforms.find(p => p.id === ladder.bottomP);
            const topPlat = platforms.find(p => p.id === ladder.topP);

            const minY = getPlatformY(botPlat, mario.x);
            const maxY = getPlatformY(topPlat, mario.x);

            if (mario.y <= minY) {
                mario.y = minY;
                mario.isClimbing = false;
                mario.currentPlatform = ladder.bottomP;
            } else if (mario.y >= maxY) {
                mario.y = maxY;
                mario.isClimbing = false;
                mario.currentPlatform = ladder.topP;
            } else {
                mario.currentPlatform = null;
            }

            el.classList.add('climbing');
            el.classList.remove('walking');
            el.classList.remove('jumping');
            if (!moving) icon.style.animationPlayState = 'paused';
            else icon.style.animationPlayState = 'running';

        } else if (mario.isJumping) {
            mario.y += mario.velocityY;
            mario.velocityY -= mario.gravity;

            let newX = mario.x + dx;
            const plat = platforms.find(p => p.id === mario.currentPlatform);
            if (plat) {
                if (newX < plat.xMin) newX = plat.xMin;
                if (newX > plat.xMax) newX = plat.xMax;
            }
            mario.x = newX;

            if (plat) {
                const platformY = getPlatformY(plat, mario.x);
                if (mario.y <= platformY) {
                    mario.y = platformY;
                    mario.isJumping = false;
                    mario.velocityY = 0;
                }
            }

            el.classList.remove('climbing');
            el.classList.remove('walking');
            el.classList.add('jumping');
            if (mario.facingRight) el.classList.remove('facing-left');
            else el.classList.add('facing-left');

        } else {
            let newX = mario.x + dx;

            const plat = platforms.find(p => p.id === mario.currentPlatform);
            if (plat) {
                if (newX < plat.xMin) newX = plat.xMin;
                if (newX > plat.xMax) newX = plat.xMax;

                mario.x = newX;
                mario.y = getPlatformY(plat, mario.x);
            }

            el.classList.remove('climbing');
            el.classList.remove('jumping');
            if (moving) {
                el.classList.add('walking');
                if (mario.facingRight) el.classList.remove('facing-left');
                else el.classList.add('facing-left');
            } else {
                el.classList.remove('walking');
            }
        }

        el.style.left = mario.x + '%';
        el.style.bottom = mario.y + '%';
    }

    function getPlatformY(plat, x) {
        const slopeFactor = 0.06;
        const offset = (x - 50) * plat.slope * slopeFactor;

        const girderHeight = 3.0;

        return plat.baseBottom + offset + girderHeight;
    }

    function getCollidingLadder(x) {
        for (const ladder of ladders) {
            if (Math.abs(x - ladder.x) < ladder.width) {
                return ladder;
            }
        }
        return null;
    }

    menuItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            console.log('Clicked:', item.id);
            currentSelection = index;
            updateMenuSelection();
            handleMenuSelect();
        });
    });

    function handleMenuSelect() {
        if (!menuItems[currentSelection]) return;

        const selectedItem = menuItems[currentSelection];
        const itemId = selectedItem.id;
        console.log('Selection:', itemId);

        switch(itemId) {
            case 'newGame':
                console.log('Starting New Game...');
                try {
                    startGame();
                } catch (e) {
                    console.error('CRITICAL: Error starting game:', e);
                    alert('Error starting game. Check console.');
                }
                break;
            case 'continueGame':
                console.log('Continuing Game...');
                break;
            case 'controls':
                console.log('Showing Controls...');
                showControls();
                break;
            case 'about':
                console.log('Showing About...');
                showAbout();
                break;
        }
    }

    function startGame() {
        console.log('Initializing Game Sequence');

        const gameScreen = document.getElementById('gameScreen');
        const dk = document.getElementById('dkGameSprite');

        if (!gameScreen) {
             console.error('Game Screen #gameScreen not found!');
             return;
        }

        if (!dk) {
            console.error('DK Sprite #dkGameSprite not found!');
            return;
        }

        gameState = 'INTRO';

        try {
            flashScreen();
        } catch(e) {
            console.warn('Flash effect failed, continuing:', e);
        }

        setTimeout(() => {
            console.log('Switching to Game Screen');
            const mainContent = document.querySelector('.main-content');
            const topBar = document.querySelector('.top-bar');

            if (mainContent) mainContent.style.display = 'none';
            if (topBar) topBar.style.display = 'none';

            gameScreen.style.display = 'flex';

            console.log('Starting Climbing Sequence');
            startClimbingSequence().catch(e => {
                console.error('Climbing sequence failed:', e);
                spawnMario();
            });

            requestAnimationFrame(gameLoop);

        }, 250);
    }

    async function startClimbingSequence() {
        const dk = document.getElementById('dkGameSprite');
        const dkImg = dk.querySelector('img');

        const moveTo = (left, bottom, duration) => {
            return new Promise(resolve => {
                dk.style.transition = `left ${duration}ms linear, bottom ${duration}ms linear`;
                dk.style.left = left;
                dk.style.bottom = bottom;

                startSpriteAnim(dkImg);

                setTimeout(() => {
                    stopSpriteAnim(dkImg);
                    resolve();
                }, duration);
            });
        };

        const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

        dk.style.transition = 'none';
        dk.style.left = '50%';
        dk.style.bottom = '5%';

        await wait(1000);

        await moveTo('85%', '5%', 2000);

        await moveTo('85%', '22%', 1500);

        await moveTo('15%', '22%', 3000);

        await moveTo('15%', '39%', 1500);

        await moveTo('70%', '39%', 2500);

        await moveTo('70%', '56%', 1500);

        await moveTo('30%', '56%', 2000);

        await moveTo('30%', '73%', 1500);

        await moveTo('50%', '73%', 1000);

        await moveTo('50%', '90%', 1500);

        console.log('DK Reached the top!');
        stopSpriteAnim(dkImg);
        chestBeat(dkImg);

        await wait(1000);
        spawnMario();
    }

    const barrels = [];
    let barrelSpawnTimer = 0;
    const BARREL_SPAWN_INTERVAL = 180;
    const BARREL_SPEED = 0.5;
    const BARREL_FALL_SPEED = 1.0;
    const BARREL_IMG = 'imgs/Screenshot_2026-02-17_at_11.35.42_AM-removebg-preview.png';
    let score = 0;
    let lives = 3;

    function spawnBarrel() {
        const gameBoard = document.querySelector('.game-board');
        if (!gameBoard) return;

        const barrelEl = document.createElement('div');
        barrelEl.className = 'barrel rolling';
        barrelEl.innerHTML = `<img src="${BARREL_IMG}" alt="barrel">`;
        gameBoard.appendChild(barrelEl);

        const barrel = {
            element: barrelEl,
            x: 50,
            y: 90 + 3,
            currentPlatform: 6,
            direction: 1,
            falling: false,
            fallTarget: null,
            active: true
        };

        barrels.push(barrel);
        console.log('Barrel spawned! Total:', barrels.length);
    }

    function updateBarrels() {
        for (let i = barrels.length - 1; i >= 0; i--) {
            const b = barrels[i];
            if (!b.active) continue;

            if (b.falling) {
                b.y -= BARREL_FALL_SPEED;

                if (b.fallTarget !== null) {
                    const targetPlat = platforms.find(p => p.id === b.fallTarget);
                    const targetY = targetPlat.baseBottom + 3;

                    if (b.y <= targetY) {
                        b.y = targetY;
                        b.falling = false;
                        b.currentPlatform = b.fallTarget;
                        b.fallTarget = null;

                        b.direction = (b.currentPlatform % 2 === 0) ? -1 : 1;

                        b.element.className = 'barrel rolling';
                    }
                } else {
                    if (b.y < -5) {
                        b.active = false;
                        b.element.remove();
                        barrels.splice(i, 1);
                        continue;
                    }
                }
            } else {
                b.x += BARREL_SPEED * b.direction;

                const plat = platforms.find(p => p.id === b.currentPlatform);
                if (!plat) continue;

                if (b.x >= plat.xMax || b.x <= plat.xMin) {
                    const belowPlatId = b.currentPlatform - 1;
                    if (belowPlatId >= 1) {
                        b.falling = true;
                        b.fallTarget = belowPlatId;
                        b.element.className = 'barrel falling';
                    } else {
                        b.active = false;
                        b.element.remove();
                        barrels.splice(i, 1);
                        continue;
                    }
                }

                b.y = plat.baseBottom + 3;
            }

            b.element.style.left = b.x + '%';
            b.element.style.bottom = b.y + '%';

            if (gameState === 'PLAYING' && checkBarrelCollision(b)) {
                handleBarrelHit();
                b.active = false;
                b.element.remove();
                barrels.splice(i, 1);
            }
        }
    }

    function checkBarrelCollision(barrel) {
        const marioSize = 4;
        const barrelSize = 3.5;

        const dx = Math.abs(mario.x - barrel.x);
        const dy = Math.abs(mario.y - barrel.y);

        return dx < (marioSize + barrelSize) / 2 && dy < (marioSize + barrelSize) / 2;
    }

    function handleBarrelHit() {
        lives--;
        console.log('Mario hit! Lives:', lives);

        const lifeIcons = document.querySelectorAll('.mario-life-icon');
        if (lifeIcons.length > 0) {
            lifeIcons[lifeIcons.length - 1].remove();
        }

        if (lives <= 0) {
            gameState = 'LOST';
            alert('GAME OVER! Final Score: ' + score);
            lives = 3;
            score = 0;
            const livesContainer = document.querySelector('.lives-container');
            if (livesContainer) {
                livesContainer.innerHTML = '';
                for (let i = 0; i < 3; i++) {
                    const icon = document.createElement('div');
                    icon.className = 'mario-life-icon';
                    livesContainer.appendChild(icon);
                }
            }
            barrels.forEach(b => b.element.remove());
            barrels.length = 0;
            spawnMario();
        } else {
            const marioEl = mario.element;
            marioEl.style.opacity = '0.3';
            setTimeout(() => {
                marioEl.style.opacity = '1';
                mario.x = 8;
                mario.currentPlatform = 1;
                const plat = platforms.find(p => p.id === 1);
                mario.y = getPlatformY(plat, mario.x);
                marioEl.style.left = mario.x + '%';
                marioEl.style.bottom = mario.y + '%';
            }, 1000);
        }
    }

    function gameLoop() {
        if (gameState === 'PLAYING') {
            updateMario();

            barrelSpawnTimer++;
            if (barrelSpawnTimer >= BARREL_SPAWN_INTERVAL) {
                barrelSpawnTimer = 0;
                spawnBarrel();
            }

            updateBarrels();

            const dkX = 50;
            const dkY = 93;
            if (Math.abs(mario.x - dkX) < 8 && Math.abs(mario.y - dkY) < 8) {
                handleWin();
            }

            score += 1;
            const scoreEl = document.querySelector('.score-container .score-value');
            if (scoreEl) scoreEl.textContent = String(score).padStart(6, '0');
        }

        requestAnimationFrame(gameLoop);
    }

    function handleWin() {
        gameState = 'WON';
        console.log('YOU WON! Score:', score);

        barrels.forEach(b => b.element.remove());
        barrels.length = 0;

        const winOverlay = document.getElementById('winOverlay');
        if (winOverlay) {
            const scoreDisplay = winOverlay.querySelector('.win-score');
            if (scoreDisplay) scoreDisplay.textContent = 'SCORE: ' + String(score).padStart(6, '0');
            winOverlay.classList.add('active');
        }
    }

    function spawnMario() {
        console.log('Mario Spawning...');
        const marioEl = document.getElementById('marioGameSprite');
        if (marioEl) {
            marioEl.style.display = 'block';
            mario.x = 8;
            mario.currentPlatform = 1;
            const plat = platforms.find(p => p.id === 1);
            mario.y = getPlatformY(plat, mario.x);

            gameState = 'PLAYING';

            marioEl.style.left = mario.x + '%';
            marioEl.style.bottom = mario.y + '%';
        }
    }

    let animInterval;
    function startSpriteAnim(imgElement) {
        if (animInterval) clearInterval(animInterval);
        let frame = 1;
        animInterval = setInterval(() => {
            frame = (frame % 3) + 1;
            imgElement.src = `imgs/${frame}.png`;
        }, 150);
    }

    function stopSpriteAnim(imgElement) {
        if (animInterval) clearInterval(animInterval);
        imgElement.src = 'imgs/1.png';
    }

    function chestBeat(imgElement) {
        if (animInterval) clearInterval(animInterval);
        let frame = 1;
        animInterval = setInterval(() => {
            frame = (frame === 1) ? 2 : 1;
            imgElement.src = `imgs/${frame}.png`;
        }, 100);

        setTimeout(() => {
            clearInterval(animInterval);
            imgElement.src = 'imgs/1.png';
        }, 3000);
    }

    function flashScreen() {
        const flash = document.getElementById('flashOverlay');
        if (!flash) return;
        flash.classList.add('active');
        setTimeout(() => {
            flash.classList.remove('active');
        }, 500);
    }

    function showControls() {
        const overlay = document.getElementById('controlsOverlay');
        if (!overlay) return;
        overlay.classList.add('active');

        function closeOverlay(e) {
            if (e.key === 'Escape' || e.type === 'click') {
                overlay.classList.remove('active');
                document.removeEventListener('keydown', closeOverlay);
            }
        }

        document.addEventListener('keydown', closeOverlay);
        overlay.addEventListener('click', closeOverlay);
    }

    function showAbout() {
        const overlay = document.getElementById('aboutOverlay');
        if (!overlay) return;
        overlay.classList.add('active');

        function closeOverlay(e) {
            if (e.key === 'Escape' || e.type === 'click') {
                overlay.classList.remove('active');
                document.removeEventListener('keydown', closeOverlay);
            }
        }

        document.addEventListener('keydown', closeOverlay);
        overlay.addEventListener('click', closeOverlay);
    }

    fullscreenBtn.addEventListener('click', function() {
        if (!document.fullscreenElement) {
            gameContainer.requestFullscreen().catch(err => {
                console.log('Fullscreen error:', err);
            });
        } else {
            document.exitFullscreen();
        }
    });

    document.addEventListener('fullscreenchange', function() {
        const icon = fullscreenBtn.querySelector('.fullscreen-icon');
        if (document.fullscreenElement) {
            icon.style.transform = 'rotate(180deg)';
        } else {
            icon.style.transform = 'rotate(0deg)';
        }
    });

    updateMenuSelection();

    gameContainer.setAttribute('tabindex', '0');
    gameContainer.focus();
});
