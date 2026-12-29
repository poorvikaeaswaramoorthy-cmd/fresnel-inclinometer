const startButton = document.getElementById("start-game");
const gameMessage = document.getElementById("game-message");

startButton.addEventListener("click", () => {
    gameMessage.textContent = "The game is ready for its first educational challenge!";
    startButton.textContent = "Game Started";
    startButton.disabled = true;
});
