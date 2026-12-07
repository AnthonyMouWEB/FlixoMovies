import { useEffect, useState } from "react";

// Animated circular rating (fills from 0 to vote_average * 10 %)
export default function RatingCircle({ className, loaded, vote }) {
  const [step, setStep] = useState(null);

  useEffect(() => {
    if (!loaded) return;
    let current = 0;
    const move = (vote || 0) * 10;

    const id = setInterval(() => {
      if (current < move) {
        current++;
      } else {
        clearInterval(id);
      }
      setStep(current);
    }, 10);

    return () => clearInterval(id);
  }, [loaded, vote]);

  let style;
  if (step !== null) {
    const color = step < 50 ? "red" : step < 75 ? "yellow" : "green";
    style = {
      backgroundImage: `conic-gradient(${color} 0% ${step}% , gray ${step}%)`,
      border: `1px solid ${color}`,
    };
  }

  return (
    <p className={className} style={style}>
      <span className="round" id="round">
        {loaded && (
          <>
            {parseInt((vote || 0) * 10)}
            <sup>%</sup>
          </>
        )}
      </span>
    </p>
  );
}
