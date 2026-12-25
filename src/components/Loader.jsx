import { useProgress } from "@react-three/drei";

// Rendered next to the <Canvas>, not inside it: drei's <Html> unmounts its own
// React root during a render, which throws in React 19.
const Loader = () => {
    const { active, progress } = useProgress();

    if (!active) return null;

    return (
        <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
            <span className="canvas-loader block"></span>
            <p style={{
                fontSize: 14,
                color: "#f1f1f1",
                fontWeight: 800,
                marginTop: 40,
            }}>
                {progress.toFixed(2)}%
            </p>
        </div>
    );
};

export default Loader;
