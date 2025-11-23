import { State } from "@/types/mdp";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface StateEditorProps {
  state: State | null;
  onUpdate: (state: State) => void;
  onClose: () => void;
}

export const StateEditor = ({ state, onUpdate, onClose }: StateEditorProps) => {
  if (!state) return null;

  return (
    <Card className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Edit State: {state.id}</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          ✕
        </Button>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="reward">Reward</Label>
          <Input
            id="reward"
            type="number"
            value={state.reward}
            onChange={(e) =>
              onUpdate({ ...state, reward: parseFloat(e.target.value) || 0 })
            }
            step="0.1"
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="terminal">Terminal State</Label>
          <Switch
            id="terminal"
            checked={state.isTerminal}
            onCheckedChange={(checked) =>
              onUpdate({ ...state, isTerminal: checked })
            }
          />
        </div>

        <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t">
          <div>Position: ({state.x}, {state.y})</div>
          <div>Current Value: {state.value.toFixed(3)}</div>
        </div>
      </div>
    </Card>
  );
};
