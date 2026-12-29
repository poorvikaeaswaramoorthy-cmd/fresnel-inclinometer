class LighthouseGameController {
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext("2d");
        this.width = 1280;
        this.height = 720;
        this.pixelRatio = 1;
        this.lastTimestamp = 0;
        this.animationFrameId = null;
        this.isPaused = false;

        this.gameState = {
            beamAngle: -0.12,
            beamTargetAngle: -0.12,
            beamPulse: 0,
            seaOffset: 0,
            keys: new Set()
        };

        if (!this.context) {
            throw new Error("HTML5 canvas 2D context is unavailable.");
        }

        this.configureCanvas();
        this.bindEvents();
        this.start();
    }

    configureCanvas() {
        this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.round(this.width * this.pixelRatio);
        this.canvas.height = Math.round(this.height * this.pixelRatio);
        this.context.setTransform(
            this.pixelRatio,
            0,
            0,
            this.pixelRatio,
            0,
            0
        );
    }

    bindEvents() {
        this.handleResize = () => this.configureCanvas();
        this.handleKeyDown = (event) => {
            if (["ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
                event.preventDefault();
            }

            this.gameState.keys.add(event.code);
        };
        this.handleKeyUp = (event) => {
            this.gameState.keys.delete(event.code);
        };
        this.handlePointerMove = (event) => {
            const bounds = this.canvas.getBoundingClientRect();
            const pointerX = ((event.clientX - bounds.left) / bounds.width) * this.width;
            const pointerY = ((event.clientY - bounds.top) / bounds.height) * this.height;
            this.gameState.beamTargetAngle =
                ((pointerY - 434) / this.width) * 1.2 +
                ((pointerX - 940) / this.width) * 0.2;
        };
        this.handlePointerDown = (event) => {
            this.handlePointerMove(event);
            this.canvas.setPointerCapture(event.pointerId);
        };
        this.handleVisibilityChange = () => {
            this.isPaused = document.hidden;
            if (!this.isPaused) {
                this.lastTimestamp = 0;
            }
        };

        window.addEventListener("resize", this.handleResize);
        window.addEventListener("keydown", this.handleKeyDown);
        window.addEventListener("keyup", this.handleKeyUp);
        window.addEventListener("visibilitychange", this.handleVisibilityChange);
        this.canvas.addEventListener("pointermove", this.handlePointerMove);
        this.canvas.addEventListener("pointerdown", this.handlePointerDown);
    }

    start() {
        if (this.animationFrameId === null) {
            this.animationFrameId = requestAnimationFrame((timestamp) => this.frame(timestamp));
        }
    }

    stop() {
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    update(deltaTime) {
        const state = this.gameState;

        if (state.keys.has("ArrowLeft")) {
            state.beamTargetAngle -= deltaTime * 0.002;
        }
        if (state.keys.has("ArrowRight")) {
            state.beamTargetAngle += deltaTime * 0.002;
        }

        state.beamTargetAngle = Math.max(-0.8, Math.min(0.8, state.beamTargetAngle));
        state.beamAngle += (state.beamTargetAngle - state.beamAngle) * Math.min(1, deltaTime * 0.006);
        state.beamPulse += deltaTime * 0.0015;
        state.seaOffset += deltaTime * 0.015;
    }

    drawSky() {
        const context = this.context;
        const gradient = context.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, "#071a2e");
        gradient.addColorStop(0.65, "#24547a");
        gradient.addColorStop(1, "#79b6d4");
        context.fillStyle = gradient;
        context.fillRect(0, 0, this.width, this.height);

        context.fillStyle = "#d9efff";
        for (let index = 0; index < 45; index += 1) {
            const x = (index * 97) % this.width;
            const y = (index * 53) % 330;
            context.beginPath();
            context.arc(x, y, index % 3 === 0 ? 2 : 1, 0, Math.PI * 2);
            context.fill();
        }
    }

    drawSea() {
        const context = this.context;
        context.fillStyle = "#123f61";
        context.fillRect(0, 485, this.width, this.height - 485);

        context.strokeStyle = "rgba(210, 238, 249, 0.45)";
        context.lineWidth = 3;
        for (let row = 0; row < 5; row += 1) {
            context.beginPath();
            for (let x = 0; x <= this.width; x += 20) {
                const y =
                    525 +
                    row * 38 +
                    Math.sin((x + row * 80 + this.gameState.seaOffset) * 0.018) * 7;
                if (x === 0) context.moveTo(x, y);
                else context.lineTo(x, y);
            }
            context.stroke();
        }
    }

    drawIsland() {
        const context = this.context;
        context.fillStyle = "#364d45";
        context.beginPath();
        context.moveTo(760, 485);
        context.bezierCurveTo(830, 410, 1040, 420, 1120, 485);
        context.closePath();
        context.fill();

        context.fillStyle = "#263b35";
        context.beginPath();
        context.moveTo(810, 485);
        context.bezierCurveTo(900, 445, 1015, 445, 1080, 485);
        context.closePath();
        context.fill();
    }

    drawLighthouse() {
        const context = this.context;
        const towerX = 940;
        const towerBottom = 468;
        const beamAngle = this.gameState.beamAngle;

        context.save();
        context.translate(towerX, towerBottom);

        context.fillStyle = "#e9e3d2";
        context.beginPath();
        context.moveTo(-42, 0);
        context.lineTo(-25, -270);
        context.lineTo(25, -270);
        context.lineTo(42, 0);
        context.closePath();
        context.fill();

        context.fillStyle = "#bf4a45";
        context.fillRect(-27, -205, 54, 34);
        context.fillRect(-31, -115, 62, 34);

        context.fillStyle = "#26384a";
        context.fillRect(-30, -300, 60, 38);
        context.fillStyle = "#f5f1df";
        context.fillRect(-38, -308, 76, 12);

        context.save();
        context.translate(0, -281);
        context.rotate(beamAngle);
        const beamAlpha = 0.28 + Math.sin(this.gameState.beamPulse) * 0.08;
        context.fillStyle = `rgba(255, 229, 145, ${beamAlpha})`;
        context.beginPath();
        context.moveTo(-4, 0);
        context.lineTo(-330, -104);
        context.lineTo(-330, 104);
        context.closePath();
        context.fill();
        context.restore();

        context.fillStyle = "#fff1ad";
        context.beginPath();
        context.arc(0, -281, 15, 0, Math.PI * 2);
        context.fill();
        context.restore();
    }

    render() {
        this.context.clearRect(0, 0, this.width, this.height);
        this.drawSky();
        this.drawSea();
        this.drawIsland();
        this.drawLighthouse();
    }

    frame(timestamp) {
        const deltaTime = this.lastTimestamp === 0
            ? 16
            : Math.min(50, timestamp - this.lastTimestamp);

        this.lastTimestamp = timestamp;
        if (!this.isPaused) {
            this.update(deltaTime);
            this.render();
        }

        this.animationFrameId = requestAnimationFrame((nextTimestamp) => this.frame(nextTimestamp));
    }
}

const canvas = document.getElementById("lighthouse-canvas");

if (canvas) {
    window.lighthouseGame = new LighthouseGameController(canvas);
}
