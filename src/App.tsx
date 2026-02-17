import { useState, useRef } from 'react'
import './App.css'
import GameCanvas from './GameCanvas'
import Menu from './Menu'
import Scores from './Scores'

function App() {
  type ScreenType = "Menu" | "InGame" | "Scores" | "Options"
  const scoresRef = useRef<number[]>([]);
  const [screen, setScreen] = useState<ScreenType>("Menu");

  return (
    <>
    {screen === "Menu" && (
      <Menu
        onStart = {() => setScreen("InGame")}
        onScores = {() => setScreen("Scores")}
      />
    )}

    {screen === "InGame" && (
      <GameCanvas 
        scores = {scoresRef}
        onBack = {() => setScreen("Menu")}
      />
    )}

    {screen === "Scores" && (
      <Scores
        scores = {scoresRef.current}
        onBack = {() => setScreen("Menu")}
      />
    )}
  </>
  )
}

export default App
