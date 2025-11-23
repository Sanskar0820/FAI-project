import { State, Policy } from "@/types/mdp";
import { StateNode } from "./StateNode";
import { Card } from "@/components/ui/card";

interface MDPCanvasProps {
  states: State[];
  policy?: Policy;
  actionNames?: { [actionId: string]: string };
  onStateSelect?: (state: State) => void;
  selectedState?: State;
  gridSize?: { rows: number; cols: number };
}

export const MDPCanvas = ({
  states,
  policy,
  actionNames,
  onStateSelect,
  selectedState,
  gridSize = { rows: 4, cols: 4 },
}: MDPCanvasProps) => {
  // Create grid layout
  const grid: (State | null)[][] = Array(gridSize.rows)
    .fill(null)
    .map(() => Array(gridSize.cols).fill(null));

  states.forEach((state) => {
    if (state.y < gridSize.rows && state.x < gridSize.cols) {
      grid[state.y][state.x] = state;
    }
  });

  return (
    <Card className="p-6 bg-card">
      <div className="flex flex-col items-center justify-center">
        <div className="inline-block space-y-2">
          {grid.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-2">
              {row.map((state, colIndex) =>
                state ? (
                  <StateNode
                    key={state.id}
                    state={state}
                    policy={policy}
                    actionNames={actionNames}
                    onSelect={onStateSelect}
                    isSelected={selectedState?.id === state.id}
                  />
                ) : (
                  <div key={`empty-${rowIndex}-${colIndex}`} className="w-20 h-20" />
                )
              )}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};
