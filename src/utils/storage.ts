import { Game, GameHistoryRecord } from '../types';

export const INITIAL_GAMES: Game[] = [
  {
    id: 'game-1',
    title: 'World History & Geography',
    description: 'Test your knowledge of ancient empires, world capitals, and historical milestones.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    categories: [
      {
        id: 'cat-1',
        categoryName: 'ANCIENT EMPIRES',
        questions: [
          { id: 'q1-1', value: 200, questionText: 'This ancient civilization built Machu Picchu high in the Andes Mountains.', answer: 'What is the Inca Empire?', explanation: 'Built in the 15th century.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q1-2', value: 400, questionText: 'This empire was ruled by Julius Caesar and Augustus.', answer: 'What is the Roman Empire?', explanation: 'Lasted for centuries across Europe and the Mediterranean.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q1-3', value: 600, questionText: 'The Great Pyramid of Giza was built as a tomb for this Egyptian pharaoh.', answer: 'Who is Khufu?', explanation: 'Constructed around 2560 BC.', type: 'Identification', options: [], isDailyDouble: true },
          { id: 'q1-4', value: 800, questionText: 'This Mesopotamian civilization is credited with inventing cuneiform writing.', answer: 'What is Sumer?', explanation: 'Developed around 3200 BC.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q1-5', value: 1000, questionText: 'Alexander the Great built an empire stretching from Greece to this Asian river.', answer: 'What is the Indus River?', explanation: 'Reached in 326 BC.', type: 'Identification', options: [], isDailyDouble: false },
        ]
      },
      {
        id: 'cat-2',
        categoryName: 'WORLD CAPITALS',
        questions: [
          { id: 'q2-1', value: 200, questionText: 'The capital city of Australia, often mistaken for Sydney or Melbourne.', answer: 'What is Canberra?', explanation: 'Planned city selected in 1908.', type: 'Multiple Choice', options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], isDailyDouble: false },
          { id: 'q2-2', value: 400, questionText: 'This European capital is known as the City of Canals.', answer: 'What is Venice? (or Amsterdam)', explanation: 'Venice has over 150 canals.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q2-3', value: 600, questionText: 'The southernmost national capital in the world.', answer: 'What is Wellington?', explanation: 'Capital of New Zealand.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q2-4', value: 800, questionText: 'This city serves as the capital of both Argentina and Brazil... wait, no, capital of Argentina.', answer: 'What is Buenos Aires?', explanation: 'Located on the Río de la Plata.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q2-5', value: 1000, questionText: 'Ulaanbaatar is the cold and windy capital of this Asian country.', answer: 'What is Mongolia?', explanation: 'Coldest capital city in the world.', type: 'Identification', options: [], isDailyDouble: false },
        ]
      },
      {
        id: 'cat-3',
        categoryName: 'SCIENCE & NATURE',
        questions: [
          { id: 'q3-1', value: 200, questionText: 'The chemical symbol for gold on the periodic table.', answer: 'What is Au?', explanation: 'Derived from Latin aurum.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q3-2', value: 400, questionText: 'This planet in our solar system is known as the Red Planet.', answer: 'What is Mars?', explanation: 'Colored by iron oxide on its surface.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q3-3', value: 600, questionText: 'The powerhouse of the cell responsible for generating chemical energy.', answer: 'What is mitochondria?', explanation: 'Produces ATP cellular energy.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q3-4', value: 800, questionText: 'Albert Einstein won the Nobel Prize in Physics for explaining this photoelectric effect.', answer: 'What is the photoelectric effect?', explanation: 'Awarded in 1921.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q3-5', value: 1000, questionText: 'The hardest natural substance known on Earth.', answer: 'What is diamond?', explanation: 'Composed of carbon atoms in a crystal lattice.', type: 'Identification', options: [], isDailyDouble: false },
        ]
      },
      {
        id: 'cat-4',
        categoryName: 'POP CULTURE & MOVIES',
        questions: [
          { id: 'q4-1', value: 200, questionText: 'This wizarding school is attended by Harry Potter.', answer: 'What is Hogwarts?', explanation: 'Located in the Scottish Highlands.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q4-2', value: 400, questionText: 'Directed by James Cameron, this 2009 sci-fi epic takes place on Pandora.', answer: 'What is Avatar?', explanation: 'Highest-grossing film of all time.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q4-3', value: 600, questionText: 'The fictional African nation ruled by Black Panther.', answer: 'What is Wakanda?', explanation: 'Advanced technological society.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q4-4', value: 800, questionText: 'In Star Wars, this wise Jedi Master trained Luke Skywalker on Dagobah.', answer: 'Who is Yoda?', explanation: 'Known for speaking in object-subject-verb syntax.', type: 'Identification', options: [], isDailyDouble: false },
          { id: 'q4-5', value: 1000, questionText: 'This animated Pixar movie features emotions named Joy, Sadness, Anger, Fear, and Disgust.', answer: 'What is Inside Out?', explanation: 'Released in 2015.', type: 'Identification', options: [], isDailyDouble: false },
        ]
      }
    ]
  }
];

export const INITIAL_HISTORY: GameHistoryRecord[] = [
  {
    id: 'hist-1',
    gameTitle: 'World History & Geography',
    datePlayed: new Date(Date.now() - 86400000 * 2).toLocaleDateString(),
    winnerName: 'Alex Turner',
    playersCount: 6,
    finalScores: [
      { name: 'Alex Turner', score: 4800 },
      { name: 'Sarah Jenkins', score: 3400 },
      { name: 'David Lee', score: 2200 }
    ],
    durationMinutes: 25
  }
];

export function getSavedGames(): Game[] {
  const data = localStorage.getItem('jeopardy_saved_games');
  if (!data) {
    localStorage.setItem('jeopardy_saved_games', JSON.stringify(INITIAL_GAMES));
    return INITIAL_GAMES;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_GAMES;
  }
}

export function saveGames(games: Game[]): void {
  localStorage.setItem('jeopardy_saved_games', JSON.stringify(games));
}

export function getGameHistory(): GameHistoryRecord[] {
  const data = localStorage.getItem('jeopardy_game_history');
  if (!data) {
    localStorage.setItem('jeopardy_game_history', JSON.stringify(INITIAL_HISTORY));
    return INITIAL_HISTORY;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_HISTORY;
  }
}

export function saveGameHistory(history: GameHistoryRecord[]): void {
  localStorage.setItem('jeopardy_game_history', JSON.stringify(history));
}
