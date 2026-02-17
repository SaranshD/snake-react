export default function Menu({ onStart, onScores }: {
    onStart: () => void;
    onScores: () => void;
}) {
    return (
        <div className="menu">
            <h1>Snake Game</h1>
            <button onClick={onStart}>Start Game</button>
            <button onClick={onScores}>View Scores</button>
            <button disabled>Options (yet to be implemented)</button>
            <p>Controls:</p>
            <p>- Arrow keys for movement</p>
            <p>- Space bar serves multiple functions</p>
            <p style={{ paddingLeft: "20px" }}>- It pauses/unpauses the game</p>
            <p style={{ paddingLeft: "20px" }}> - It restarts the game when a game over has occurred</p>
            <p style={{ paddingLeft: "20px" }}> - It also saves your game (unless it's a game over)</p>
        </div>
    )
}