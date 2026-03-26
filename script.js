


let countries= []
let humanCountry= ''
let computerCountry= ''
let currentPlayer= 'human'
let guessedLetters= {human: [], computer: []};
let difficulty= 'medium'



// Initialisation
document.addEventListener('DOMContentLoaded', async () => {
  await loadCountries();
  initCountrySelection();
});

// Chargement des pays
async function loadCountries() {
  try {
    const response = await fetch('countries.json');
    if (!response.ok) throw new Error('Erreur de réseau');
    countries = await response.json();
    if (!Array.isArray(countries)) throw new Error('Format de données invalide');
    populateCountrySelect();
  } catch (error) {
    console.error("Erreur de chargement:", error);
    showFeedback("Erreur de chargement des pays. Rechargez la page.");
  }
}


// Choix du pays
function populateCountrySelect() {
  const select = document.getElementById('human-country');
  select.innerHTML = '<option value="">Choisissez un pays</option>';

  countries.forEach(country => {
    const option = document.createElement('option');
    option.value = country.name; // Valeur de l'option
    option.textContent = `${country.flag} ${country.name}`; // Texte avec emoji
    select.appendChild(option);
  });
}



// Initialisation de la sélection
function initCountrySelection() {
  const difficultySelect = document.getElementById('difficulty');
  const countrySelect = document.getElementById('human-country');
  
  difficultySelect.addEventListener('change', () => {
    const difficulty = difficultySelect.value;
    const difficultyLevel = {
      easy: 1,
      medium: 2,
      hard: 3
    }[difficulty];
    populateCountrySelect(difficultyLevel);
  });
  
  countrySelect.addEventListener('change', (e) => {
    humanCountry = e.target.value;
    if (humanCountry) startGame();
  });
  
  // Initialiser avec la difficulté par défaut
  populateCountrySelect(2); // Moyen par défaut
}


// Choix des pays par l'ordi
function chooseComputerCountry() {
  return countries[Math.floor(Math.random() * countries.length)].name;
}




// Fonction des indices
function getHint(countryName) {
  const country = countries.find(c => c.name === countryName);
  return country ? country.hint : "Aucun indice disponible";
}



// Démarrer le jeu
function startGame() {
  const difficulty = document.getElementById('difficulty').value;
  const difficultyLevel = {
    easy: 1,
    medium: 2,
    hard: 3
  }[difficulty];


  // L'ordinateur choisit un pays aléatoire
  computerCountry = chooseComputerCountry(difficultyLevel);



  // Initialiser les tableaux de lettres devinées
  guessedLetters = {
    human: [],
    computer: []
  };

  // Afficher les interfaces de jeu
  document.getElementById('selection-phase').classList.add('hidden');
  document.getElementById('game-phase').classList.remove('hidden');

  // Initialiser les affichages
  renderWordDisplay('human-target', computerCountry, []);
  renderWordDisplay('computer-target', humanCountry, []);

  // Configurer les événements
  setupGameEvents();

  return computerCountry;
}



// Afficher le mot avec les lettres devinées
function renderWordDisplay(elementId, word, guessedLetters) {
  const container = document.getElementById(elementId);
  container.innerHTML = '';

  word.split('').forEach((letter, index) => {
    const box = document.createElement('div');
    box.className = `letter-box w-10 h-10 border-2 rounded flex items-center justify-center text-xl font-bold ${
      guessedLetters.includes(letter.toLowerCase()) ? 'bg-green-100' : ''
    }`;
    box.textContent = guessedLetters.includes(letter.toLowerCase()) ? letter : '_';
    container.appendChild(box);
  });
}

// Configurer les événements de jeu
function setupGameEvents() {
  // Proposition de lettre par le joueur
  document.getElementById('human-submit-letter').addEventListener('click', () => {
    const letterInput = document.getElementById('human-letter');
    const letter = letterInput.value.trim().toLowerCase();
    
    if (!letter || letter.length !== 1) return;
    
    processLetterGuess('human', letter);
    letterInput.value = '';
  });

  // Proposition de mot complet par le joueur
  document.getElementById('human-submit-guess').addEventListener('click', () => {
    const guessInput = document.getElementById('human-full-guess');
    const guess = guessInput.value.trim();
    
    if (!guess) return;
    
    processFullGuess('human', guess);
    guessInput.value = '';
  });
}

function processLetterGuess(player, letter) {
  

  const targetWord = player === 'human' ? computerCountry : humanCountry;
  
  // Validation renforcée
  if (!letter || letter.length !== 1 || !letter.match(/[a-z]/i)) {
    showFeedback("Veuillez entrer une lettre valide");
    return;
  }
  
  letter = letter.toLowerCase();
  
  if (guessedLetters[player].includes(letter)) {
    showFeedback(`Vous avez déjà proposé la lettre ${letter.toUpperCase()}`);
    return;
  }

  guessedLetters[player].push(letter);

  const occurrences = targetWord.toLowerCase()
    .split('')
    .map((char, index) => char === letter ? index : -1)
    .filter(index => index !== -1);

  if (player === 'human') {
    renderWordDisplay('human-target', computerCountry, guessedLetters.human);
  } else {
    renderWordDisplay('computer-target', humanCountry, guessedLetters.computer);
  }

  // Nouveau : Stocker si la lettre est correcte
  const isCorrect = occurrences.length > 0;
  
  // Vérifier d'abord si le mot est complet
  if (checkWordCompletion(player, targetWord)) {
    return; // Si le mot est complet, on arrête là
  }

  // Sinon, afficher le feedback approprié
  if (isCorrect) {
    showFeedback(`Bonne lettre! (${letter.toUpperCase()}) - Tour suivant`);
  } else {
    showFeedback(`Lettre incorrecte (${letter.toUpperCase()}) - Tour suivant`);
  }

  setTimeout(() => switchPlayer(), 1000);
}



function processFullGuess(player, guess) {
  const targetWord = player === 'human' ? computerCountry : humanCountry;
  
  if (guess.toLowerCase() === targetWord.toLowerCase()) {
    // Le joueur a gagné
    endGame(player, targetWord);
  } else {
    // Mauvaise réponse, passer au joueur suivant
    showFeedback(`${player === 'human' ? 'Vous' : "L'ordinateur"} avez fait une mauvaise supposition`);
    switchPlayer();
  }
}

// Changer de joueur
function switchPlayer() {
  currentPlayer = currentPlayer === 'human' ? 'computer' : 'human';
  
  if (currentPlayer === 'computer') {
    // Simuler le tour de l'ordinateur
    setTimeout(computerTurn, 1000);
  }
}

// Tour de l'ordi
function computerTurn() {
  const difficulty = document.getElementById('difficulty').value;
  let letterToGuess = '';

  switch(difficulty) {
    case 'easy':
      letterToGuess = getRandomLetter();
      break;
      
    case 'medium':
      letterToGuess = getFrequencyBasedLetter(false);
      break;
      
    case 'hard':
      letterToGuess = getFrequencyBasedLetter(true);
      break;
  }

  // Simuler un délai de réflexion
  const delay = {
    easy: 2000,
    medium: 1000,
    hard: 500
  }[difficulty];

  setTimeout(() => {
    processLetterGuess('computer', letterToGuess);
  }, delay);
}



// Stratégies d'IA
function getRandomLetter() {
  // Lettre aléatoire non essayée
  const availableLetters = humanCountry.toLowerCase()
    .split('')
    .filter(letter => !guessedLetters.computer.includes(letter) && letter.match(/[a-z]/));
  
  return availableLetters.length > 0 
    ? availableLetters[Math.floor(Math.random() * availableLetters.length)]
    : makeFinalGuess();
}

function makeFinalGuess() {
  // Quand il ne reste que quelques lettres cachées
  const unknownPositions = humanCountry.toLowerCase()
    .split('')
    .map((letter, index) => guessedLetters.computer.includes(letter) ? null : index)
    .filter(val => val !== null);
  
  if (unknownPositions.length <= 2) {
    const partialGuess = humanCountry.split('').map((letter, index) => {
      return guessedLetters.computer.includes(letter.toLowerCase()) ? letter : '_';
    }).join('');
    
    showFeedback(`L'ordinateur tente de deviner: ${partialGuess}`);
    setTimeout(() => {
      processFullGuess('computer', humanCountry);
    }, 1500);
    return '';
  }
  
  return String.fromCharCode(97 + Math.floor(Math.random() * 26)); // Retourne une lettre aléatoire si tout échoue
}

function getFrequencyBasedLetter(useSmartStrategy) {
  // Prend en compte toutes les lettres non devinées
  const remainingLetters = humanCountry.toLowerCase()
    .split('')
    .filter(letter => !guessedLetters.computer.includes(letter) && letter.match(/[a-z]/));
  
  if (remainingLetters.length === 0) return makeFinalGuess();

  // Fréquence des lettres dans la langue plutôt que dans le mot
  const frenchLetterFrequency = 'easnrtoulidcmpévghfbqyxjèêkwzàâçîôûùïü'; 
  
  if (useSmartStrategy) {
    // Cherche d'abord les lettres fréquentes en français non essayées
    for (let letter of frenchLetterFrequency) {
      if (remainingLetters.includes(letter) && !guessedLetters.computer.includes(letter)) {
        return letter;
      }
    }
  }
  
  // Fallback: première lettre non devinée
  return remainingLetters[0];
}


// Vérifier si un joueur a complété le mot
function checkWordCompletion(player, word) {
  const uniqueLetters = [...new Set(word.toLowerCase().replace(/[^a-z]/g, ''))];
  const guessedAll = uniqueLetters.every(letter => 
    guessedLetters[player].includes(letter)
  );
  
  if (guessedAll) {
    endGame(player, word);
    return true; // Retourne true si le jeu est terminé
  }
  return false; // Retourne false si le jeu continue
}

// Fin du jeu
function endGame(winner, word) {
  const resultDiv = document.getElementById('result-message');
  resultDiv.classList.remove('hidden');
  
  if (winner === 'human') {
    resultDiv.innerHTML = `
      <div class="alert alert-success">
        <div>
          <span>🎉 Bravo! Vous avez deviné le pays: ${word}</span>
        </div>
      </div>
    `;
  } else {
    resultDiv.innerHTML = `
      <div class="alert alert-error">
        <div>
          <span>😢 L'ordinateur a deviné votre pays: ${word}</span>
        </div>
      </div>
      <br>
      <div class="alert alert-success">
        <div>
          <span> L'ordinateur avait choisi: ${computerCountry}</span>
        </div>
      </div>
    `;
  }
  
  // Désactiver les entrées
  document.getElementById('human-letter').disabled = true;
  document.getElementById('human-submit-letter').disabled = true;
  document.getElementById('human-full-guess').disabled = true;
  document.getElementById('human-submit-guess').disabled = true;
}

// Afficher un feedback
function showFeedback(message) {
  const feedbackElement = document.getElementById('computer-move');
  feedbackElement.innerHTML = `
    <div class="animate-pulse bg-${difficultyColor()}-100 p-2 rounded">
      ${message}
    </div>
  `;
  
  // Ajout d'un timeout pour effacer le message après 3 secondes
  setTimeout(() => {
    feedbackElement.innerHTML = '';
  }, 3000);
}



function difficultyColor() {
  const body= document.getElementById('body');
  const boite= document.getElementById('boite');
  const difficulty = document.getElementById('difficulty').value;
  // Changer l'arrière plan

  if (difficulty==='medium') {
    body.className="h-64 bg-gradient-to-r from-cyan-500 to-blue-500";
    boite.className="h-64 bg-gradient-to-r from-cyan-500 to-blue-500";
  }
  return {
    easy: 'blue',
    medium: 'yellow',
    hard: 'red'
  }[difficulty];
}