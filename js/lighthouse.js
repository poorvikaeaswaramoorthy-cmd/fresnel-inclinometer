const canvas = document.getElementById("lighthouse-canvas");
const context = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

function configureCanvasResolution() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WIDTH * pixelRatio;
    canvas.height = HEIGHT * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

configureCanvasResolution();
window.addEventListener("resize", configureCanvasResolution);

function drawSky() {
    const gradient = context.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, "#071a2e");
    gradient.addColorStop(0.65, "#24547a");
    gradient.addColorStop(1, "#79b6d4");
    context.fillStyle = gradient;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.fillStyle = "#d9efff";
    for (let index = 0; index < 45; index += 1) {
        const x = (index * 97) % WIDTH;
        const y = (index * 53) % 330;
        context.beginPath();
        context.arc(x, y, index % 3 === 0 ? 2 : 1, 0, Math.PI * 2);
        context.fill();
    }
}

function drawSea() {
    context.fillStyle = "#123f61";
    context.fillRect(0, 485, WIDTH, HEIGHT - 485);

    context.strokeStyle = "rgba(210, 238, 249, 0.45)";
    context.lineWidth = 3;
    for (let row = 0; row < 5; row += 1) {
        context.beginPath();
        for (let x = 0; x <= WIDTH; x += 20) {
            const y = 525 + row * 38 + Math.sin((x + row * 80) * 0.018) * 7;
            if (x === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
        }
        context.stroke();
    }
}

function drawIsland() {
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

function drawLighthouse(time) {
    const towerX = 940;
    const towerBottom = 468;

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

    const beamAlpha = 0.28 + Math.sin(time * 0.0015) * 0.08;
    context.fillStyle = `rgba(255, 229, 145, ${beamAlpha})`;
    context.beginPath();
    context.moveTo(-4, -286);
    context.lineTo(-330, -390);
    context.lineTo(-330, -210);
    context.closePath();
    context.fill();

    context.fillStyle = "#fff1ad";
    context.beginPath();
    context.arc(0, -281, 15, 0, Math.PI * 2);
    context.fill();

    context.restore();
}

function render(time) {
    drawSky();
    drawSea();
    drawIsland();
    drawLighthouse(time);
    requestAnimationFrame(render);
}

requestAnimationFrame(render);
