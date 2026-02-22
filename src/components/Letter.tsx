import React, { useContext } from "react"

import { AppContext } from "../App"
import { LetterStatus } from "../helpers"

type Props = {
  letterPos: number
  attemptVal: number
}

function Letter({ letterPos, attemptVal }: Props) {
  const {
    board,
    boardStatus,
    currAttempt,
    correctWord,
    letterStatus,
    setLetterStatus,
  } = useContext(AppContext)
  const letter = board[attemptVal][letterPos]

  // compute color
  let letterState = ""
  let status = LetterStatus.Unknown

  if (currAttempt.attempt > attemptVal) {
    status = boardStatus[attemptVal][letterPos]

    switch (status) {
      case LetterStatus.Letter:
        letterState = "almost"
        break
      case LetterStatus.LetterAndPosition:
        letterState = "correct"
        break
      case LetterStatus.Disabled:
        letterState = "error"
        break
      default:
        break
    }
  }

  return (
    <div className="letter" id={letterState}>
      {letter}
    </div>
  )
}

export default Letter
