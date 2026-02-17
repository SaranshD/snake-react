import { useEffect, useRef, useState } from "react";
import GameState, { type Direction, type Status } from "./game";

export default function GameCanvas({ scores, onBack }: {
  scores: React.RefObject<number[]>;
  onBack: () => void;
  }) {
  const [uiState, setuiState] = useState({
    score: 0,
    status: "Active" as Status,
    direction: "Up" as Direction,
    durationSec: 0,
  })

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nextDirRef = useRef<Direction>("Up");
  const maxScoreRef = useRef<number>(0);
  const tick_ms = 100;
  const windowWidth = 600;
  const windowHeight = 600;
  const cellSz = 20;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let activeTimeMs = 0;
    let lastTickTime = performance.now();
    let inputTaken = false;

    let state = new GameState(windowWidth, windowHeight, cellSz);

    function draw() {
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgb(0,255,0)';

      for (const k of state.occupied) {
        const [x, y] = k.split(",").map(Number);
        ctx.fillRect(x, y, cellSz, cellSz);
      }

      ctx.fillStyle = `rgb(0,0,255)`
      ctx.fillRect(state.food.pos.x, state.food.pos.y, cellSz, cellSz);
    }

    function onKeyDown(inp: KeyboardEvent) {
      if (inputTaken) return;

      switch(inp.key) {
        case " ":
          if (state.status === "GameOver") { 
            scores.current.push(state.score);
            state.reset();
            activeTimeMs = 0;
          }  
          else {
            state.status = (state.status === "Active") ? "Paused" : "Active";
          }
          break;
        case "ArrowUp":
          nextDirRef.current = "Up";
          inputTaken = true;
          break;
        case "ArrowLeft":
          nextDirRef.current = "Left";
          inputTaken = true;
          break;
        case "ArrowDown":
          nextDirRef.current = "Down";
          inputTaken = true;
          break;
        case "ArrowRight":
          nextDirRef.current = "Right";
          inputTaken = true;
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);

    let rafId: number;

    function gameLoop(now: number) {
      if (now - lastTickTime >= tick_ms) {
        state.updateState(nextDirRef.current);
        setuiState({
          score: state.score,
          status: state.status,
          direction: state.snake.dir,
          durationSec: Math.floor(activeTimeMs / 1000),
        })
        inputTaken = false;

        const delta = now - lastTickTime;
        lastTickTime = now;

        if (state.status === "Active") {
          activeTimeMs += delta;
          maxScoreRef.current = (state.score > maxScoreRef.current) ? state.score : maxScoreRef.current;
        }
      } 

      draw();
      rafId = requestAnimationFrame(gameLoop);   
    }

    gameLoop(performance.now()); 

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
    }
  }, []);

  return (
    <div className="game-container">
      <canvas ref={canvasRef} width={windowWidth} height={windowHeight} />

        <div className="hud">
          <div className="hud-static">
            <div className="hud-element">Score</div>  
            <div className="hud-element">High Score</div>
            <div className="hud-element">Game status</div>
            <div className="hud-element">Current snake direction</div>
            <div className="hud-element">Current run duration</div>
          </div>
          <div className="hud-dynamic">
            <div className="hud-element">{uiState.score}</div>  
            <div className="hud-element">{maxScoreRef.current}</div>
            <div className="hud-element">{uiState.status}</div>
            <div className="hud-element">{uiState.direction}</div>
            <div className="hud-element">{uiState.durationSec} s</div>
          </div>
        </div>
        <button onClick={onBack}>Back to Menu</button>
    </div>
  );
}
