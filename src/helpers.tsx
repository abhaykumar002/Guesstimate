// Word banks are now served from the public folder
const wordMainBank = "wordle-nytimes-main-bank.txt"
const wordAcceptableBank = "wordle-nytimes-acceptable-bank.txt"

export enum LetterStatus {
  Unknown = 0,
  Letter = 2,
  LetterAndPosition = 4,
  Disabled = 1,
}

export function computeGuessStatus(
  guess: string,
  correctWord: string
): Array<LetterStatus> {
  // normalize inputs
  guess = guess.toLocaleUpperCase()
  correctWord = correctWord.toLocaleUpperCase()

  let remainder = correctWord
  let status = new Array(5).fill(LetterStatus.Unknown)

  // NOTE: to ensure proper coloring of the letters, it is impossible
  // to first identify correctly located letters, otherwise an incorrectly
  // located letter could be orange, and the subsequent correctly located
  // letter could be grey.

  // FIRST PASS: find all letters properly located
  for (let i = 0; i < guess.length; i++) {
    const c = guess.charAt(i)

    if (c === correctWord.charAt(i)) {
      // remove the first occurrence (important to color repetitions accurately)
      remainder = remainder.replace(c, "")

      // record that this matches both letter and position
      status[i] = LetterStatus.LetterAndPosition
    }
  }

  // SECOND PASS: find letters incorrectly located
  for (let i = 0; i < guess.length; i++) {
    const c = guess.charAt(i)

    // skip properly positioned letters
    if (c === correctWord.charAt(i)) continue

    // EITHER: the letter is in the word
    if (remainder.includes(c)) {
      remainder = remainder.replace(c, "")

      // since we have located correctly positioned letters, we know this is incorrectly positioned
      status[i] = LetterStatus.Letter
    }
    // OR: there are no more occurrences of the letter to be found
    else {
      status[i] = LetterStatus.Disabled
    }
  }

  return status
}

export const boardDefault = [
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
]

export const boardStatusDefault = [
  [
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
  ],
  [
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
  ],
  [
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
  ],
  [
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
  ],
  [
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
  ],
  [
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
    LetterStatus.Unknown,
  ],
]

async function generateWordSetFromWordBank(
  wordBank: string
): Promise<{ wordSet: Set<string> }> {
  try {
    const fullUrl = new URL(wordBank, window.location.origin).href
    console.log(`Fetching word bank from: ${fullUrl}`)
    const response = await fetch(wordBank)
    if (!response.ok) {
      throw new Error(`Failed to fetch word bank: ${response.statusText}`)
    }
    const result = await response.text()
    if (result.trim().startsWith("<!DOCTYPE html>") || result.trim().startsWith("<html")) {
      throw new Error(`Fetched HTML instead of text bank. Possible 404.`)
    }
    const wordArr = result.toUpperCase().split(/\r?\n/)
    const cleanedWords = wordArr.map((word) => word.trim()).filter((word) => word.length > 0)
    console.log(`Loaded ${cleanedWords.length} words from ${wordBank}. Sample: ${cleanedWords.slice(0, 5).join(", ")}`)
    const wordSet = new Set(cleanedWords)
    return { wordSet }
  } catch (error) {
    console.error(`Error loading word bank ${wordBank}:`, error)
    return { wordSet: new Set() }
  }
}

export async function generateAcceptableWordSet(): Promise<{
  wordSet: Set<string>
}> {
  const publicUrl = process.env.PUBLIC_URL || ""
  try {
    const [acceptableResponse, mainResponse] = await Promise.all([
      generateWordSetFromWordBank(`${publicUrl}/wordle-nytimes-acceptable-bank.txt`),
      generateWordSetFromWordBank(`${publicUrl}/wordle-nytimes-main-bank.txt`),
    ])

    const combinedSet = new Set([
      ...Array.from(acceptableResponse.wordSet),
      ...Array.from(mainResponse.wordSet),
    ])

    console.log("Total words loaded for validation:", combinedSet.size)
    return { wordSet: combinedSet }
  } catch (error) {
    console.error("Failed to load word sets:", error)
    return { wordSet: new Set() }
  }
}

export async function generateMainWordSet(): Promise<{ wordSet: Set<string> }> {
  const publicUrl = process.env.PUBLIC_URL || ""
  return generateWordSetFromWordBank(`${publicUrl}/wordle-nytimes-main-bank.txt`)
}

export function getRandomItemFromSet<X>(set: Set<X>) {
  const arr = Array.from(set.keys())
  const randomIndex = Math.floor(Math.random() * arr.length)
  const item = arr[randomIndex]
  return item
}
