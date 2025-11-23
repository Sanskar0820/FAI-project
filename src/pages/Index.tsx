import { useState, useEffect } from "react";
import { MDP, State, Action, Transition, AlgorithmState, AlgorithmType } from "@/types/mdp";
import { MDPCanvas } from "@/components/mdp/MDPCanvas";
import { ControlPanel } from "@/components/mdp/ControlPanel";
import { StateEditor } from "@/components/mdp/StateEditor";
import { valueIteration, policyIteration, qLearningStep } from "@/utils/mdpAlgorithms";
import { toast } from "sonner";

const Index = () => {
  const [gridSize] = useState({ rows: 4, cols: 4 });
  
  // Initialize default MDP (grid world)
  const [states, setStates] = useState<State[]>(() => {
    const initialStates: State[] = [];
    for (let y = 0; y < gridSize.rows; y++) {
      for (let x = 0; x < gridSize.cols; x++) {
        initialStates.push({
          id: `S${y}${x}`,
          x,
          y,
          reward: y === 0 && x === 3 ? 1 : y === 1 && x === 3 ? -1 : -0.04,
          value: 0,
          isTerminal: (y === 0 && x === 3) || (y === 1 && x === 3),
        });
      }
    }
    return initialStates;
  });

  const [actions] = useState<Action[]>([
    { id: "up", name: "up", dx: 0, dy: -1 },
    { id: "down", name: "down", dx: 0, dy: 1 },
    { id: "left", name: "left", dx: -1, dy: 0 },
    { id: "right", name: "right", dx: 1, dy: 0 },
  ]);

  const [transitions, setTransitions] = useState<Transition[]>(() => {
    // Create stochastic transitions (80% intended, 10% each perpendicular)
    const trans: Transition[] = [];
    states.forEach((state) => {
      if (state.isTerminal) return;

      actions.forEach((action) => {
        const targetX = Math.max(0, Math.min(gridSize.cols - 1, state.x + action.dx));
        const targetY = Math.max(0, Math.min(gridSize.rows - 1, state.y + action.dy));
        const targetState = states.find((s) => s.x === targetX && s.y === targetY);

        if (targetState) {
          // Main transition (80%)
          trans.push({
            fromState: state.id,
            action: action.id,
            toState: targetState.id,
            probability: 0.8,
          });

          // Perpendicular actions (10% each)
          const perpActions = actions.filter(
            (a) => a.id !== action.id && (a.dx !== -action.dx || a.dy !== -action.dy)
          );

          perpActions.slice(0, 2).forEach((perpAction) => {
            const perpX = Math.max(0, Math.min(gridSize.cols - 1, state.x + perpAction.dx));
            const perpY = Math.max(0, Math.min(gridSize.rows - 1, state.y + perpAction.dy));
            const perpState = states.find((s) => s.x === perpX && s.y === perpY);

            if (perpState) {
              trans.push({
                fromState: state.id,
                action: action.id,
                toState: perpState.id,
                probability: 0.1,
              });
            }
          });
        }
      });
    });
    return trans;
  });

  const [discountFactor, setDiscountFactor] = useState(0.9);
  const [learningRate, setLearningRate] = useState(0.1);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>("value-iteration");
  const [selectedState, setSelectedState] = useState<State | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>({
    iteration: 0,
    values: {},
    policy: {},
    isConverged: false,
  });

  const mdp: MDP = {
    states,
    actions,
    transitions,
    discountFactor,
  };

  // Update state values when algorithm state changes
  useEffect(() => {
    setStates((prevStates) =>
      prevStates.map((state) => ({
        ...state,
        value: algorithmState.values[state.id] || 0,
      }))
    );
  }, [algorithmState.values]);

  // Auto-play algorithm
  useEffect(() => {
    if (!isPlaying || algorithmState.isConverged) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      handleStep();
    }, 500);

    return () => clearTimeout(timer);
  }, [isPlaying, algorithmState]);

  const handleStep = () => {
    let newState: AlgorithmState;

    switch (algorithm) {
      case "value-iteration":
        newState = valueIteration(mdp, algorithmState);
        break;
      case "policy-iteration":
        newState = policyIteration(mdp, algorithmState);
        break;
      case "q-learning":
        newState = qLearningStep(mdp, algorithmState, learningRate);
        break;
      default:
        return;
    }

    setAlgorithmState(newState);

    if (newState.isConverged && algorithm !== "q-learning") {
      toast.success("Algorithm converged!");
      setIsPlaying(false);
    }
  };

  const handleReset = () => {
    setAlgorithmState({
      iteration: 0,
      values: {},
      policy: {},
      isConverged: false,
    });
    setIsPlaying(false);
    toast.info("Algorithm reset");
  };

  const handleStateUpdate = (updatedState: State) => {
    setStates((prevStates) =>
      prevStates.map((s) => (s.id === updatedState.id ? updatedState : s))
    );
    setSelectedState(updatedState);
    toast.success("State updated");
  };

  const actionNames = actions.reduce(
    (acc, action) => {
      acc[action.id] = action.name;
      return acc;
    },
    {} as { [key: string]: string }
  );

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
            MDP Explorer
          </h1>
          <p className="text-muted-foreground">
            Interactive Markov Decision Process Visualization & Algorithm Simulator
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Controls */}
          <div className="space-y-6">
            <ControlPanel
              algorithm={algorithm}
              onAlgorithmChange={(alg) => {
                setAlgorithm(alg);
                handleReset();
              }}
              discountFactor={discountFactor}
              onDiscountFactorChange={(value) => {
                setDiscountFactor(value);
                const newMdp = { ...mdp, discountFactor: value };
              }}
              learningRate={learningRate}
              onLearningRateChange={setLearningRate}
              isPlaying={isPlaying}
              onPlayPause={() => setIsPlaying(!isPlaying)}
              onStep={handleStep}
              onReset={handleReset}
              iteration={algorithmState.iteration}
              isConverged={algorithmState.isConverged}
            />

            {selectedState && (
              <StateEditor
                state={selectedState}
                onUpdate={handleStateUpdate}
                onClose={() => setSelectedState(null)}
              />
            )}
          </div>

          {/* Center - MDP Canvas */}
          <div className="lg:col-span-2">
            <MDPCanvas
              states={states}
              policy={algorithmState.policy}
              actionNames={actionNames}
              onStateSelect={setSelectedState}
              selectedState={selectedState || undefined}
              gridSize={gridSize}
            />

            {/* Legend */}
            <div className="mt-6 p-4 bg-card rounded-lg border">
              <h4 className="font-semibold mb-3 text-sm">Legend</h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-success/20 border-2 border-success" />
                  <span>Positive Reward</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-warning/20 border-2 border-warning" />
                  <span>Negative Reward</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-muted border-2 border-border" />
                  <span>Neutral State</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border-2 border-primary border-dashed" />
                  <span>Terminal State</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg text-accent">↑</span>
                  <span>Optimal Action</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-success">+0.5</span>
                  <span>State Value</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
