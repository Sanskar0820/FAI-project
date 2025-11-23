import { State, Policy } from "@/types/mdp";
import { cn } from "@/lib/utils";

interface StateNodeProps {
  state: State;
  policy?: Policy;
  actionNames?: { [actionId: string]: string };
  onSelect?: (state: State) => void;
  isSelected?: boolean;
}

export const StateNode = ({
  state,
  policy,
  actionNames,
  onSelect,
  isSelected,
}: StateNodeProps) => {
  const getActionArrow = (actionId?: string) => {
    if (!actionId) return "";
    const name = actionNames?.[actionId] || actionId;
    const arrows: { [key: string]: string } = {
      up: "↑",
      down: "↓",
      left: "←",
      right: "→",
    };
    return arrows[name.toLowerCase()] || name;
  };

  const getRewardColor = (reward: number) => {
    if (reward > 0) return "bg-success/20 border-success";
    if (reward < 0) return "bg-warning/20 border-warning";
    return "bg-muted border-border";
  };

  const valueColor = state.value > 0 ? "text-success" : state.value < 0 ? "text-warning" : "text-muted-foreground";

  return (
    <button
      onClick={() => onSelect?.(state)}
      className={cn(
        "relative w-20 h-20 rounded-lg border-2 transition-all duration-300 hover:scale-105 hover:shadow-md",
        getRewardColor(state.reward),
        isSelected && "ring-2 ring-accent ring-offset-2",
        state.isTerminal && "border-primary border-dashed"
      )}
    >
      {/* State ID */}
      <div className="absolute top-1 left-1 text-xs font-semibold text-foreground/60">
        {state.id}
      </div>

      {/* Policy Arrow */}
      {policy && policy[state.id] && !state.isTerminal && (
        <div className="absolute top-1 right-1 text-lg font-bold text-accent">
          {getActionArrow(policy[state.id])}
        </div>
      )}

      {/* Value */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className={cn("text-lg font-bold", valueColor)}>
            {state.value.toFixed(2)}
          </div>
          <div className="text-xs text-muted-foreground">
            R: {state.reward > 0 ? "+" : ""}{state.reward}
          </div>
        </div>
      </div>

      {/* Terminal indicator */}
      {state.isTerminal && (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xs font-bold text-primary">
          END
        </div>
      )}
    </button>
  );
};
