/* =====================================================================
       LIVE MINI DEMOS (Black & Crimson theme, zero purchases/shop)
       Not: Orijinal repo dosyalarınızı gömmek için bu bloğu güncelleyebilirsiniz.
       ===================================================================== */
    let activeGame = null;

    function focusGame(name) {
      activeGame = name;
      document.getElementById('climbPanel').classList.toggle('focused', name === 'climb');
      document.getElementById('snakePanel').classList.toggle('focused', name === 'snake');
    }

    function readBest(key) {
      try { return parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) { return 0; }
    }
    function writeBest(key, val) {
      try { localStorage.setItem(key, String(val)); } catch (e) {}
    }

    // --- 1) PIXEL CLIMB MINI DEMO (Manual Jump Only: W / ArrowUp / Space) ---
    (function initPixelClimb() {
      const canvas = document.getElementById('climbCanvas');
      const ctx = canvas.getContext('2d');
      const scoreEl = document.getElementById('climbScore');
      const bestEl = document.getElementById('climbBest');
      const overlay = document.getElementById('climbOverlay');
      const overlayTitle = document.getElementById('climbOverlayTitle');
      const overlaySub = document.getElementById('climbOverlaySub');
      const startBtn = document.getElementById('climbStartBtn');

      const W = canvas.width;   // 180
      const H = canvas.height;  // 360
      let best = readBest('gh_climb_best');
      bestEl.textContent = best;

      let running = false;
      let rafId = null;
      let lastTime = 0;
      let score = 0;
      let keys = { left: false, right: false };
      let pointerX = null;
      let player = { x: W / 2 - 7, y: H - 40, w: 14, h: 16, vx: 0, vy: 0, onGround: true };
      let platforms = [];

      function makePlatforms() {
        platforms = [];
        // Wide safe starting platform
        platforms.push({ x: W / 2 - 42, y: H - 24, w: 84, h: 7, dx: 0 });
        for (let y = H - 68; y > -20; y -= 44) {
          const pw = 44 + Math.random() * 14;
          platforms.push({
            x: 8 + Math.random() * (W - pw - 16),
            y,
            w: pw,
            h: 7,
            dx: Math.random() < 0.25 ? (Math.random() < 0.5 ? 0.52 : -0.52) : 0
          });
        }
      }

      function tryJump() {
        if (!running) return;
        if (player.onGround) {
          player.vy = -4.9;
          player.onGround = false;
        }
      }

      function draw() {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#0d0507');
        g.addColorStop(0.65, '#1e080c');
        g.addColorStop(1, '#360d13');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = 'rgba(255, 77, 77, 0.05)';
        for (let x = 0; x < W; x += 18) ctx.fillRect(x, 0, 1, H);
        for (let y = 0; y < H; y += 18) ctx.fillRect(0, y, W, 1);

        platforms.forEach(pl => {
          ctx.fillStyle = '#090304';
          ctx.fillRect(Math.round(pl.x) - 1, Math.round(pl.y) - 1, Math.round(pl.w) + 2, pl.h + 2);
          ctx.fillStyle = pl.dx ? '#ff4d4d' : '#a32b31';
          ctx.fillRect(Math.round(pl.x), Math.round(pl.y), Math.round(pl.w), pl.h);
          ctx.fillStyle = '#ff8787';
          ctx.fillRect(Math.round(pl.x) + 2, Math.round(pl.y) + 1, Math.round(pl.w) - 4, 2);
        });

        const px = Math.round(player.x);
        const py = Math.round(player.y);
        ctx.fillStyle = '#000';
        ctx.fillRect(px - 1, py - 1, player.w + 2, player.h + 2);
        ctx.fillStyle = '#211415';
        ctx.fillRect(px + 2, py, 10, 4);
        ctx.fillStyle = '#f1c6b1';
        ctx.fillRect(px + 3, py + 4, 8, 5);
        ctx.fillStyle = '#000';
        ctx.fillRect(px + 8, py + 5, 2, 2);
        ctx.fillStyle = '#2c2224';
        ctx.fillRect(px + 1, py + 9, 12, 7);
        ctx.fillStyle = '#ff4d4d';
        ctx.fillRect(px + 5, py + 9, 2, 6);
        ctx.fillRect(px + 8, py + 9, 2, 6);
      }

      function step(now) {
        if (!running) return;
        if (!lastTime) lastTime = now;
        // Normalize to 60fps so 120Hz/144Hz/240Hz PC monitors don't run too fast
        const dt = Math.min((now - lastTime) / 16.667, 2.0);
        lastTime = now;

        // Smooth, gradual horizontal acceleration/deceleration
        let targetVx = 0;
        if (keys.left) targetVx = -2.05;
        else if (keys.right) targetVx = 2.05;
        else if (pointerX !== null) {
          const center = player.x + player.w / 2;
          const diff = pointerX - center;
          targetVx = Math.abs(diff) > 4 ? Math.max(-2.05, Math.min(2.05, diff * 0.065)) : 0;
        }
        const accel = targetVx !== 0 ? 0.24 : 0.26;
        player.vx += (targetVx - player.vx) * Math.min(1, accel * dt);
        if (Math.abs(player.vx) < 0.03 && targetVx === 0) player.vx = 0;

        // Move platforms first so we can carry the player
        platforms.forEach(pl => {
          if (pl.dx) {
            pl.x += pl.dx * dt;
            if (pl.x <= 6 || pl.x + pl.w >= W - 6) pl.dx *= -1;
          }
        });

        const prevBottom = player.y + player.h;
        player.x += player.vx * dt;
        if (player.x + player.w < 0) player.x = W;
        if (player.x > W) player.x = -player.w;

        // Gentle gravity (only when airborne)
        if (!player.onGround) {
          player.vy += 0.135 * dt;
          player.y += player.vy * dt;
        }

        // Check platform landing & staying on ground
        let landed = null;
        if (player.vy >= 0) {
          for (const pl of platforms) {
            const horizOverlap = player.x + player.w - 2 >= pl.x && player.x + 2 <= pl.x + pl.w;
            if (horizOverlap && prevBottom <= pl.y + 4 && player.y + player.h >= pl.y) {
              landed = pl;
              break;
            }
          }
        }

        if (landed) {
          player.y = landed.y - player.h;
          player.vy = 0;
          player.onGround = true;
          if (landed.dx) player.x += landed.dx * dt;
        } else {
          // Check if player walked off the edge of the current platform
          const standing = platforms.some(pl =>
            Math.abs(player.y + player.h - pl.y) <= 2 &&
            player.x + player.w - 2 >= pl.x &&
            player.x + 2 <= pl.x + pl.w
          );
          if (!standing) {
            player.onGround = false;
          }
        }

        // Scroll camera upward gently as player climbs
        if (player.y < H * 0.44) {
          const dy = H * 0.44 - player.y;
          player.y = H * 0.44;
          score += Math.round(dy * 0.5);
          scoreEl.textContent = score;
          if (score > best) {
            best = score;
            bestEl.textContent = best;
            writeBest('gh_climb_best', best);
          }
          platforms.forEach(pl => { pl.y += dy; });
          platforms = platforms.filter(pl => pl.y < H + 12);
          while (platforms.length < 9) {
            const topY = Math.min(...platforms.map(p => p.y));
            const pw = 42 + Math.random() * 14;
            platforms.push({
              x: 8 + Math.random() * (W - pw - 16),
              y: topY - (38 + Math.random() * 14),
              w: pw,
              h: 7,
              dx: score > 40 && Math.random() < 0.3 ? (Math.random() < 0.5 ? 0.72 : -0.72) : 0
            });
          }
        }

        if (player.y > H + 12) {
          running = false;
          cancelAnimationFrame(rafId);
          overlayTitle.textContent = 'OYUN BİTTİ';
          overlaySub.textContent = `Skorun: ${score} • Rekor: ${best}`;
          startBtn.textContent = 'Tekrar Oyna';
          overlay.classList.remove('hidden');
          draw();
          return;
        }

        draw();
        rafId = requestAnimationFrame(step);
      }

      function startGame() {
        focusGame('climb');
        cancelAnimationFrame(rafId);
        score = 0;
        lastTime = 0;
        scoreEl.textContent = '0';
        makePlatforms();
        const startPlat = platforms[0];
        player = {
          x: startPlat.x + startPlat.w / 2 - 7,
          y: startPlat.y - 16,
          w: 14,
          h: 16,
          vx: 0,
          vy: 0,
          onGround: true
        };
        running = true;
        overlay.classList.add('hidden');
        rafId = requestAnimationFrame(step);
      }

      startBtn.addEventListener('click', startGame);
      document.getElementById('climbPanel').addEventListener('pointerdown', () => focusGame('climb'));

      canvas.addEventListener('pointerdown', e => {
        focusGame('climb');
        if (!running) return;
        const rect = canvas.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / rect.width) * W;
        tryJump();
      });
      canvas.addEventListener('pointermove', e => {
        if (!running || pointerX === null) return;
        const rect = canvas.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / rect.width) * W;
      });
      window.addEventListener('pointerup', () => { pointerX = null; });

      window.addEventListener('keydown', e => {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        if (activeGame !== 'climb') return;
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') { keys.left = true; if (running) e.preventDefault(); }
        if (k === 'arrowright' || k === 'd') { keys.right = true; if (running) e.preventDefault(); }
        if (k === 'w' || k === 'arrowup' || k === ' ') {
          if (running) {
            e.preventDefault();
            tryJump();
          }
        }
      });
      window.addEventListener('keyup', e => {
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') keys.left = false;
        if (k === 'arrowright' || k === 'd') keys.right = false;
      });

      makePlatforms();
      const p0 = platforms[0];
      player = { x: p0.x + p0.w / 2 - 7, y: p0.y - 16, w: 14, h: 16, vx: 0, vy: 0, onGround: true };
      draw();
    })();

    // --- 2) SNAKERUSH MINI DEMO (Smooth Interpolated + Wrap-Around Walls) ---
    (function initSnakeRush() {
      const canvas = document.getElementById('snakeCanvas');
      const ctx = canvas.getContext('2d');
      const scoreEl = document.getElementById('snakeScore');
      const bestEl = document.getElementById('snakeBest');
      const overlay = document.getElementById('snakeOverlay');
      const overlayTitle = document.getElementById('snakeOverlayTitle');
      const overlaySub = document.getElementById('snakeOverlaySub');
      const startBtn = document.getElementById('snakeStartBtn');

      const CELL = 12;
      const COLS = Math.floor(canvas.width / CELL);   // 15
      const ROWS = Math.floor(canvas.height / CELL);  // 30
      const STEP_MS = 105; // crisp, smooth pace

      let best = readBest('gh_snake_best');
      bestEl.textContent = best;

      let rafId = null;
      let lastTime = 0;
      let acc = 0;
      let running = false;
      let score = 0;
      let dir = { x: 0, y: -1 };
      let nextDir = { x: 0, y: -1 };
      let snake = [];
      let prevSnake = [];
      let food = { x: 7, y: 10 };
      let touchStart = null;

      function cloneSnake(arr) {
        return arr.map(seg => ({ x: seg.x, y: seg.y }));
      }

      function spawnFood() {
        let f;
        do {
          f = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
        } while (snake.some(seg => seg.x === f.x && seg.y === f.y));
        food = f;
      }

      function lerpWrap(a, b, t, max) {
        let d = b - a;
        if (Math.abs(d) > max / 2) return b; // jump cleanly on screen wrap instead of streaking across
        return a + d * t;
      }

      function draw(alpha) {
        ctx.fillStyle = '#0d0507';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Subtle checkerboard grid
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            if ((x + y) % 2 === 0) {
              ctx.fillStyle = '#16090c';
              ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
            }
          }
        }

        // Pulsing ruby food
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);
        ctx.fillStyle = pulse > 0.5 ? '#ff4d4d' : '#e03131';
        ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);
        ctx.fillStyle = '#ffe3e3';
        ctx.fillRect(food.x * CELL + 4, food.y * CELL + 4, 2, 2);

        // Smoothly interpolated snake segments
        for (let i = snake.length - 1; i >= 0; i--) {
          const cur = snake[i];
          const prev = prevSnake[i] || cur;
          const ix = lerpWrap(prev.x, cur.x, alpha, COLS) * CELL;
          const iy = lerpWrap(prev.y, cur.y, alpha, ROWS) * CELL;

          ctx.fillStyle = i === 0 ? '#ff4d4d' : (i % 2 === 0 ? '#c92a2a' : '#8f1d22');
          ctx.fillRect(ix + 1, iy + 1, CELL - 2, CELL - 2);
          if (i === 0) {
            ctx.fillStyle = '#090304';
            ctx.fillRect(ix + 3, iy + 3, 2, 2);
            ctx.fillRect(ix + CELL - 5, iy + 3, 2, 2);
          }
        }
      }

      function stepLogic() {
        prevSnake = cloneSnake(snake);
        dir = nextDir;

        // Wrap around walls (NO wall death!)
        const head = {
          x: (snake[0].x + dir.x + COLS) % COLS,
          y: (snake[0].y + dir.y + ROWS) % ROWS
        };

        // Only self-collision ends the run
        if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
          running = false;
          cancelAnimationFrame(rafId);
          overlayTitle.textContent = 'OYUN BİTTİ';
          overlaySub.textContent = `Skorun: ${score} • Rekor: ${best}`;
          startBtn.textContent = 'Tekrar Oyna';
          overlay.classList.remove('hidden');
          draw(1);
          return;
        }

        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score += 10;
          scoreEl.textContent = score;
          if (score > best) {
            best = score;
            bestEl.textContent = best;
            writeBest('gh_snake_best', best);
          }
          spawnFood();
        } else {
          snake.pop();
        }
      }

      function loop(now) {
        if (!running) return;
        if (!lastTime) lastTime = now;
        const dt = Math.min(now - lastTime, 50);
        lastTime = now;
        acc += dt;

        while (acc >= STEP_MS && running) {
          acc -= STEP_MS;
          stepLogic();
        }

        if (running) {
          const alpha = Math.min(1, acc / STEP_MS);
          draw(alpha);
          rafId = requestAnimationFrame(loop);
        }
      }

      function setDir(name) {
        if (!running) return;
        if (name === 'up' && dir.y !== 1) nextDir = { x: 0, y: -1 };
        if (name === 'down' && dir.y !== -1) nextDir = { x: 0, y: 1 };
        if (name === 'left' && dir.x !== 1) nextDir = { x: -1, y: 0 };
        if (name === 'right' && dir.x !== -1) nextDir = { x: 1, y: 0 };
      }

      function resetState() {
        cancelAnimationFrame(rafId);
        score = 0;
        scoreEl.textContent = '0';
        acc = 0;
        lastTime = 0;
        dir = { x: 0, y: -1 };
        nextDir = { x: 0, y: -1 };
        const midY = Math.floor(ROWS / 2);
        snake = [{ x: 7, y: midY }, { x: 7, y: midY + 1 }, { x: 7, y: midY + 2 }];
        prevSnake = cloneSnake(snake);
        spawnFood();
        draw(1);
      }

      function startGame() {
        focusGame('snake');
        resetState();
        running = true;
        overlay.classList.add('hidden');
        rafId = requestAnimationFrame(loop);
      }

      startBtn.addEventListener('click', startGame);
      document.getElementById('snakePanel').addEventListener('pointerdown', () => focusGame('snake'));

      canvas.addEventListener('pointerdown', e => {
        focusGame('snake');
        touchStart = { x: e.clientX, y: e.clientY };
      });
      canvas.addEventListener('pointerup', e => {
        if (!touchStart || !running) { touchStart = null; return; }
        const dx = e.clientX - touchStart.x;
        const dy = e.clientY - touchStart.y;
        touchStart = null;
        if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
        if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 'right' : 'left');
        else setDir(dy > 0 ? 'down' : 'up');
      });

      window.addEventListener('keydown', e => {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        if (activeGame !== 'snake' || !running) return;
        const k = e.key.toLowerCase();
        if (k === 'arrowup' || k === 'w') { setDir('up'); e.preventDefault(); }
        if (k === 'arrowdown' || k === 's') { setDir('down'); e.preventDefault(); }
        if (k === 'arrowleft' || k === 'a') { setDir('left'); e.preventDefault(); }
        if (k === 'arrowright' || k === 'd') { setDir('right'); e.preventDefault(); }
      });

      resetState();
    })();
