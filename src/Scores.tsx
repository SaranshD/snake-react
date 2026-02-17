export default function Scores( {scores, onBack}: {
    scores: number[];
    onBack: () => void;
}) {
    return (
        <div>
            <h2>Scores</h2>
            <ul>
                {scores.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
            <button onClick={onBack}>Back</button>
        </div>
    )
}