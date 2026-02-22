import {
  createContext,
  Dispatch,
  SetStateAction,
  useEffect,
  useState,
} from "react"

import "./App.css"

import {
  boardDefault,
  boardStatusDefault,
  computeGuessStatus,
  generateAcceptableWordSet,
  generateMainWordSet,
  getRandomItemFromSet,
  LetterStatus,
} from "./helpers"
import Board from "./components/Board"
import Keyboard from "./components/Keyboard"
import GameOver from "./components/GameOver"

export interface IWordleGameContext {
  board: string[][]
  setBoard: Dispatch<SetStateAction<string[][]>>
  boardStatus: LetterStatus[][]
  setBoardStatus: Dispatch<SetStateAction<LetterStatus[][]>>
  currAttempt: { attempt: number; letterPos: number }
  setCurrAttempt: Dispatch<
    SetStateAction<{ attempt: number; letterPos: number }>
  >
  onDelete: () => void
  onEnter: () => void
  onSelectLetter: (key: string) => void
  correctWord: string
  letterStatus: Map<string, LetterStatus>
  setLetterStatus: Dispatch<SetStateAction<Map<string, LetterStatus>>>
  gameOver: { gameOver: boolean; guessedWord: boolean }
  setGameOver: Dispatch<
    SetStateAction<{ gameOver: boolean; guessedWord: boolean }>
  >
}

export const AppContext = createContext<IWordleGameContext>(
  {} as IWordleGameContext
)

function App() {
  const [board, setBoard] = useState<string[][]>(boardDefault)
  const [boardStatus, setBoardStatus] = useState<LetterStatus[][]>(boardStatusDefault)
  const [currAttempt, setCurrAttempt] = useState({
    attempt: 0,
    letterPos: 0,
  })
  const [wordSet, setWordSet] = useState<Set<string>>(new Set())
  const [letterStatus, setLetterStatus] = useState<Map<string, LetterStatus>>(
    new Map()
  )
  const [gameOver, setGameOver] = useState({
    gameOver: false,
    guessedWord: false,
  })

  //const correctWord = "RIGHT";
  const [correctWord, setCorrectWord] = useState("RIGHT")

  // generate set once (by empty deps)
  useEffect(() => {
    // this is the word bank of acceptable words
    generateAcceptableWordSet().then((words) => {
      setWordSet(words.wordSet)
    })
    // to make guesses easier, this is the word bank of "common" words
    generateMainWordSet().then((wordsy) => {
      const word = getRandomItemFromSet(wordsy.wordSet)
      setCorrectWord(word)
      console.log("Correct Word: ", word)
    })
  }, [])

  const onSelectLetter = (key: string) => {
    if (currAttempt.letterPos >= 5) return
    const newBoard = board.map((row: string[]) => [...row])
    newBoard[currAttempt.attempt][currAttempt.letterPos] = key
    setBoard(newBoard)
    setCurrAttempt({ ...currAttempt, letterPos: currAttempt.letterPos + 1 })
  }

  const onDelete = () => {
    if (currAttempt.letterPos === 0) return
    const newBoard = board.map((row: string[]) => [...row])
    newBoard[currAttempt.attempt][currAttempt.letterPos - 1] = ""
    setBoard(newBoard)
    setCurrAttempt({ ...currAttempt, letterPos: currAttempt.letterPos - 1 })
  }

  const onEnter = () => {
    if (currAttempt.letterPos !== 5) return

    const currWord = board[currAttempt.attempt].join("").toUpperCase()
    console.log("Checking word:", currWord, "in set of size:", wordSet.size)
    if (!wordSet.has(currWord)) {
      return alert(`Word not found: "${currWord}" (Bank size: ${wordSet.size})`)
    }

    // compute the status of the letters
    const guessStatus = computeGuessStatus(currWord, correctWord)

    // update board status
    const newBoardStatus = boardStatus.map((row: LetterStatus[]) => [...row])
    newBoardStatus[currAttempt.attempt] = guessStatus
    setBoardStatus(newBoardStatus)

    // update keyboard letter status
    const newLetterStatus = new Map(letterStatus)
    currWord.split("").forEach((letter: string, i: number) => {
      const status = guessStatus[i]
      const oldStatus = newLetterStatus.get(letter) || LetterStatus.Unknown
      if ((status as number) > (oldStatus as number)) {
        newLetterStatus.set(letter, status)
      }
    })
    setLetterStatus(newLetterStatus)

    // defining here because it won't be refreshed after the setCurrAttempt
    const nextAttemptCount = currAttempt.attempt + 1

    setCurrAttempt({
      attempt: nextAttemptCount,
      letterPos: 0,
    })

    if (currWord === correctWord) {
      setGameOver({
        gameOver: true,
        guessedWord: true,
      })
    } else if (nextAttemptCount === 6) {
      setGameOver({
        gameOver: true,
        guessedWord: false,
      })
    }
  }

  return (
    <div className="App">
      <nav>
        <h1>Wordle</h1>
      </nav>
      <AppContext.Provider
        value={{
          board,
          setBoard,
          boardStatus,
          setBoardStatus,
          currAttempt,
          setCurrAttempt,
          onDelete,
          onEnter,
          onSelectLetter,
          correctWord,
          letterStatus,
          setLetterStatus,
          gameOver,
          setGameOver,
        }}
      >
        <div className="game">
          <Board />
          {gameOver.gameOver ? <GameOver /> : <Keyboard />}
        </div>
      </AppContext.Provider>
    </div>
  )
}

export default App
