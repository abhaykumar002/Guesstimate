import React from "react"
import { AppContext } from "../App"

function GameOver() {
  const { gameOver, currAttempt, correctWord } = React.useContext(AppContext)
  return (
    <div className="gameOver">
      <h1>{gameOver.guessedWord ? "Magnificent!" : "Glass Half Full"}</h1>
      <h3>{gameOver.guessedWord ? "You solved it!" : "The word was:"}</h3>
      <h1 className="correctWord">{correctWord}</h1>
      {gameOver.guessedWord && (
        <h3>Guessed in {currAttempt.attempt} {currAttempt.attempt === 1 ? 'attempt' : 'attempts'}</h3>
      )}
      <button className="playAgain" onClick={() => window.location.reload()}>
        Play Again
      </button>
    </div>
  )
}

export default GameOver
