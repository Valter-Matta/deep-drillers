const STORAGE_KEY_PLAYERS = "deepDrillersPlayers";
const STORAGE_KEY_INDEX = "deepDrillersCurrentIndex";

const players = [];
let currentIndex = -1;

const nameInput = document.getElementById("playerNameInput");
const addPlayerBtn = document.getElementById("addPlayerBtn");

const playerNameDisplay = document.getElementById("playerNameDisplay");
const playerIndexDisplay = document.getElementById("playerIndexDisplay");
const fuelValueEl = document.getElementById("fuelValue");
const mineralsValueEl = document.getElementById("mineralsValue");
const playerIndicators = document.getElementById("playerIndicators");

const noPlayersMessage = document.getElementById("noPlayersMessage");
const resourcesSection = document.getElementById("resourcesSection");
const carousel = document.getElementById("carousel");

const deletePlayerBtn = document.getElementById("deletePlayerBtn");

/* ---------- PERSISTENZA ---------- */

function saveState() {
	try {
		localStorage.setItem(STORAGE_KEY_PLAYERS, JSON.stringify(players));
		localStorage.setItem(STORAGE_KEY_INDEX, String(currentIndex));
	} catch (e) {
		console.error("Errore salvataggio stato Deep Drillers:", e);
	}
}

function loadState() {
	try {
		const savedPlayers = localStorage.getItem(STORAGE_KEY_PLAYERS);
		const savedIndex = localStorage.getItem(STORAGE_KEY_INDEX);

		if (savedPlayers) {
			const parsed = JSON.parse(savedPlayers);
			if (Array.isArray(parsed)) {
				parsed.forEach((p) => {
					if (
						p &&
						typeof p.name === "string" &&
						typeof p.fuel === "number" &&
						typeof p.minerals === "number"
					) {
						players.push({
							name: p.name,
							fuel: p.fuel,
							minerals: p.minerals,
						});
					}
				});
			}
		}

		if (savedIndex !== null) {
			const idx = parseInt(savedIndex, 10);
			if (!Number.isNaN(idx)) {
				currentIndex = idx;
			}
		}
	} catch (e) {
		console.error("Errore caricamento stato Deep Drillers:", e);
	}
}

/* ---------- RENDER UI ---------- */

function render() {
	const hasPlayers = players.length > 0;

	if (!hasPlayers) {
		currentIndex = -1;
		playerNameDisplay.textContent = "Nessun giocatore";
		playerIndexDisplay.textContent = "0 / 0";
		fuelValueEl.textContent = "0";
		mineralsValueEl.textContent = "0";
		resourcesSection.style.display = "none";
		noPlayersMessage.style.display = "block";
		playerIndicators.innerHTML = "";
		deletePlayerBtn.disabled = true;
		deletePlayerBtn.classList.add("btn-danger-disabled");
		return;
	}

	if (currentIndex < 0) currentIndex = 0;
	if (currentIndex >= players.length) currentIndex = players.length - 1;

	const p = players[currentIndex];

	playerNameDisplay.textContent = p.name;
	playerIndexDisplay.textContent = `${currentIndex + 1} / ${players.length}`;
	fuelValueEl.textContent = p.fuel;
	mineralsValueEl.textContent = p.minerals;

	resourcesSection.style.display = "grid";
	noPlayersMessage.style.display = "none";
	deletePlayerBtn.disabled = false;
	deletePlayerBtn.classList.remove("btn-danger-disabled");

	playerIndicators.innerHTML = "";
	players.forEach((pl, idx) => {
		const dot = document.createElement("button");
		dot.className = "indicator" + (idx === currentIndex ? " active" : "");
		dot.type = "button";
		dot.innerHTML = `<span>${idx + 1}</span>`;
		dot.addEventListener("click", () => {
			currentIndex = idx;
			saveState();
			render();
		});
		playerIndicators.appendChild(dot);
	});
}

/* ---------- LOGICA ---------- */

function addPlayer() {
	const name = nameInput.value.trim();
	if (!name) {
		nameInput.focus();
		return;
	}

	players.push({
		name,
		fuel: 0,
		minerals: 0,
	});

	currentIndex = players.length - 1;

	nameInput.value = "";
	nameInput.focus();

	saveState();
	render();
}

function changeScore(type, delta) {
	if (players.length === 0 || currentIndex < 0) return;

	const p = players[currentIndex];
	const key = type === "fuel" ? "fuel" : "minerals";

	p[key] = Math.max(0, p[key] + delta);
	saveState();
	render();
}

function goToPrevPlayer() {
	if (players.length === 0) return;
	currentIndex = (currentIndex - 1 + players.length) % players.length;
	saveState();
	render();
}

function goToNextPlayer() {
	if (players.length === 0) return;
	currentIndex = (currentIndex + 1) % players.length;
	saveState();
	render();
}

function deleteCurrentPlayer() {
	if (players.length === 0 || currentIndex < 0) return;

	// rimuovi il giocatore corrente
	players.splice(currentIndex, 1);

	// sistema l'indice
	if (players.length === 0) {
		currentIndex = -1;
	} else if (currentIndex >= players.length) {
		currentIndex = players.length - 1;
	}

	saveState();
	render();
}

/* ---------- EVENTI UI ---------- */

addPlayerBtn.addEventListener("click", addPlayer);

nameInput.addEventListener("keydown", (e) => {
	if (e.key === "Enter") {
		e.preventDefault();
		addPlayer();
	}
});

document.querySelectorAll(".stepper button").forEach((btn) => {
	btn.addEventListener("click", () => {
		const type = btn.dataset.type;
		const op = btn.dataset.op;
		const delta = op === "inc" ? 1 : -1;
		changeScore(type, delta);
	});
});

deletePlayerBtn.addEventListener("click", deleteCurrentPlayer);

/* ---------- SWIPE TOUCH PER CAMBIO GIOCATORE ---------- */

let touchStartX = null;
const SWIPE_THRESHOLD = 50; // px minimi per considerare uno swipe

carousel.addEventListener("touchstart", (e) => {
	if (e.touches.length === 1) {
		touchStartX = e.touches[0].clientX;
	}
});

carousel.addEventListener("touchend", (e) => {
	if (touchStartX === null) return;
	const endX = e.changedTouches[0].clientX;
	const diffX = endX - touchStartX;

	if (Math.abs(diffX) > SWIPE_THRESHOLD) {
		if (diffX < 0) {
			goToNextPlayer();
		} else {
			goToPrevPlayer();
		}
	}

	touchStartX = null;
});

/* (Opzionale) swipe anche con mouse drag su desktop */
let mouseDown = false;
let mouseStartX = null;

carousel.addEventListener("mousedown", (e) => {
	mouseDown = true;
	mouseStartX = e.clientX;
});

document.addEventListener("mouseup", (e) => {
	if (!mouseDown || mouseStartX === null) return;
	const diffX = e.clientX - mouseStartX;

	if (Math.abs(diffX) > SWIPE_THRESHOLD) {
		if (diffX < 0) {
			goToNextPlayer();
		} else {
			goToPrevPlayer();
		}
	}

	mouseDown = false;
	mouseStartX = null;
});

/* ---------- AVVIO ---------- */

loadState();
render();
