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
            cloudOffset: 0,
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
        state.cloudOffset += deltaTime * 0.004;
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

        context.fillStyle = "rgba(255, 220, 155, 0.18)";
        context.beginPath();
        context.arc(170, 120, 68, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = "#f4daa2";
        context.beginPath();
        context.arc(170, 120, 42, 0, Math.PI * 2);
        context.fill();

        this.drawCloud(260 + (this.gameState.cloudOffset % 1100), 145, 1);
        this.drawCloud(720 + (this.gameState.cloudOffset * 0.7 % 1200), 85, 0.72);
        this.drawCloud(1120 + (this.gameState.cloudOffset * 0.45 % 1300), 190, 0.58);
    }

    drawCloud(x, y, scale) {
        const context = this.context;
        context.save();
        context.translate(x % (this.width + 300), y);
        context.scale(scale, scale);
        context.fillStyle = "rgba(226, 241, 247, 0.32)";
        context.beginPath();
        context.arc(-55, 10, 34, 0, Math.PI * 2);
        context.arc(-18, -2, 46, 0, Math.PI * 2);
        context.arc(26, 8, 38, 0, Math.PI * 2);
        context.arc(62, 16, 28, 0, Math.PI * 2);
        context.fill();
        context.restore();
    }

    drawSea() {
        const context = this.context;
        const seaGradient = context.createLinearGradient(0, 485, 0, this.height);
        seaGradient.addColorStop(0, "#1d607f");
        seaGradient.addColorStop(1, "#082b44");
        context.fillStyle = seaGradient;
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

        context.fillStyle = "rgba(245, 240, 196, 0.24)";
        context.beginPath();
        context.moveTo(0, 505);
        context.lineTo(410, 505);
        context.lineTo(330, 515);
        context.lineTo(0, 515);
        context.closePath();
        context.fill();
    }

    drawIsland() {
        const context = this.context;
        context.fillStyle = "#1f3b36";
        context.beginPath();
        context.moveTo(670, 485);
        context.bezierCurveTo(760, 385, 1125, 360, 1280, 465);
        context.lineTo(1280, 485);
        context.closePath();
        context.fill();

        context.fillStyle = "#364d45";
        context.beginPath();
        context.moveTo(720, 485);
        context.bezierCurveTo(795, 405, 1035, 395, 1165, 485);
        context.closePath();
        context.fill();

        context.fillStyle = "#526c4c";
        context.beginPath();
        context.moveTo(795, 485);
        context.bezierCurveTo(875, 430, 1025, 425, 1125, 485);
        context.closePath();
        context.fill();

        this.drawCoastalVegetation(800, 462, 1);
        this.drawCoastalVegetation(1080, 445, 0.8);
        this.drawRock(705, 492, 42, 24);
        this.drawRock(1160, 492, 58, 30);
        this.drawRock(1215, 501, 34, 19);
    }

    drawCoastalVegetation(x, y, scale) {
        const context = this.context;
        context.save();
        context.translate(x, y);
        context.scale(scale, scale);
        context.strokeStyle = "#91a86a";
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(0, 0);
        context.quadraticCurveTo(-18, -28, -28, -38);
        context.moveTo(0, 0);
        context.quadraticCurveTo(4, -34, 12, -48);
        context.moveTo(0, 0);
        context.quadraticCurveTo(22, -24, 34, -30);
        context.stroke();
        context.restore();
    }

    drawRock(x, y, width, height) {
        const context = this.context;
        context.fillStyle = "#60716f";
        context.beginPath();
        context.moveTo(x - width / 2, y);
        context.lineTo(x - width * 0.32, y - height);
        context.lineTo(x + width * 0.22, y - height * 0.82);
        context.lineTo(x + width / 2, y);
        context.closePath();
        context.fill();
    }

    drawPlatforms() {
        const context = this.context;

        context.fillStyle = "#5e4b3b";
        context.fillRect(865, 462, 150, 18);
        context.fillStyle = "#8b6c50";
        context.fillRect(855, 452, 170, 10);

        context.fillStyle = "#bcae93";
        context.fillRect(867, 448, 146, 5);

        context.strokeStyle = "#d8cfb9";
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(870, 448);
        context.lineTo(870, 408);
        context.moveTo(1010, 448);
        context.lineTo(1010, 408);
        context.moveTo(870, 414);
        context.lineTo(1010, 414);
        context.stroke();

        context.fillStyle = "#6c5540";
        context.fillRect(884, 480, 112, 8);
        context.fillRect(895, 488, 90, 7);

        context.fillStyle = "#e3d6b7";
        context.fillRect(900, 495, 80, 7);
        context.fillStyle = "#7a6047";
        context.fillRect(910, 502, 60, 7);

        context.strokeStyle = "rgba(235, 225, 198, 0.55)";
        context.lineWidth = 2;
        for (let step = 0; step < 4; step += 1) {
            context.beginPath();
            context.moveTo(918 + step * 8, 509 + step * 8);
            context.lineTo(978 - step * 8, 509 + step * 8);
            context.stroke();
        }
    }

    drawBuoy() {
        const context = this.context;
        const x = 330;
        const y = 575 + Math.sin(this.gameState.seaOffset * 0.04) * 5;

        context.fillStyle = "#e9eee9";
        context.beginPath();
        context.moveTo(x - 18, y);
        context.lineTo(x - 11, y - 34);
        context.lineTo(x + 11, y - 34);
        context.lineTo(x + 18, y);
        context.closePath();
        context.fill();

        context.fillStyle = "#d84b45";
        context.fillRect(x - 12, y - 26, 24, 10);
        context.strokeStyle = "#d84b45";
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(x, y - 34);
        context.lineTo(x, y - 49);
        context.stroke();
        context.beginPath();
        context.arc(x, y - 52, 4, 0, Math.PI * 2);
        context.fill();

        context.strokeStyle = "rgba(210, 238, 249, 0.55)";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(x, y + 2, 33, 0.15, Math.PI - 0.15);
        context.stroke();
    }

    drawSeabirds() {
        const context = this.context;
        const birds = [
            { x: 465, y: 205, size: 1 },
            { x: 515, y: 175, size: 0.72 },
            { x: 555, y: 235, size: 0.58 }
        ];

        context.strokeStyle = "rgba(226, 241, 247, 0.82)";
        context.lineWidth = 3;
        for (const bird of birds) {
            const x = bird.x + Math.sin(this.gameState.beamPulse * 0.35) * 6;
            context.beginPath();
            context.moveTo(x - 12 * bird.size, bird.y);
            context.quadraticCurveTo(
                x - 6 * bird.size,
                bird.y - 7 * bird.size,
                x,
                bird.y
            );
            context.quadraticCurveTo(
                x + 6 * bird.size,
                bird.y - 7 * bird.size,
                x + 12 * bird.size,
                bird.y
            );
            context.stroke();
        }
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
        this.drawPlatforms();
        this.drawBuoy();
        this.drawSeabirds();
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
