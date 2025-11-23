import { AlgorithmType } from "@/types/mdp";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";

interface ControlPanelProps {
  algorithm: AlgorithmType;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
  discountFactor: number;
  onDiscountFactorChange: (value: number) => void;
  learningRate?: number;
  onLearningRateChange?: (value: number) => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  onStep: () => void;
  onReset: () => void;
  iteration: number;
  isConverged: boolean;
}

export const ControlPanel = ({
  algorithm,
  onAlgorithmChange,
  discountFactor,
  onDiscountFactorChange,
  learningRate,
  onLearningRateChange,
  isPlaying,
  onPlayPause,
  onStep,
  onReset,
  iteration,
  isConverged,
}: ControlPanelProps) => {
  return (
    <Card className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4 text-foreground">Algorithm Controls</h3>

        {/* Algorithm Selection */}
        <div className="space-y-2 mb-4">
          <Label htmlFor="algorithm">Algorithm</Label>
          <Select value={algorithm} onValueChange={(value) => onAlgorithmChange(value as AlgorithmType)}>
            <SelectTrigger id="algorithm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="value-iteration">Value Iteration</SelectItem>
              <SelectItem value="policy-iteration">Policy Iteration</SelectItem>
              <SelectItem value="q-learning">Q-Learning</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Discount Factor */}
        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <Label>Discount Factor (γ)</Label>
            <span className="text-sm text-muted-foreground">{discountFactor.toFixed(2)}</span>
          </div>
          <Slider
            value={[discountFactor]}
            onValueChange={(values) => onDiscountFactorChange(values[0])}
            min={0}
            max={1}
            step={0.05}
            className="w-full"
          />
        </div>

        {/* Learning Rate (Q-Learning only) */}
        {algorithm === "q-learning" && learningRate !== undefined && onLearningRateChange && (
          <div className="space-y-2 mb-4">
            <div className="flex justify-between">
              <Label>Learning Rate (α)</Label>
              <span className="text-sm text-muted-foreground">{learningRate.toFixed(2)}</span>
            </div>
            <Slider
              value={[learningRate]}
              onValueChange={(values) => onLearningRateChange(values[0])}
              min={0.01}
              max={1}
              step={0.05}
              className="w-full"
            />
          </div>
        )}

        {/* Playback Controls */}
        <div className="flex gap-2 pt-4 border-t">
          <Button
            onClick={onPlayPause}
            variant="default"
            size="sm"
            className="flex-1"
            disabled={isConverged}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Play
              </>
            )}
          </Button>
          <Button onClick={onStep} variant="outline" size="sm" disabled={isConverged}>
            <SkipForward className="w-4 h-4" />
          </Button>
          <Button onClick={onReset} variant="outline" size="sm">
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>

        {/* Status */}
        <div className="mt-4 pt-4 border-t space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Iteration:</span>
            <span className="font-semibold text-foreground">{iteration}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Status:</span>
            <span
              className={`font-semibold ${
                isConverged ? "text-success" : "text-accent"
              }`}
            >
              {isConverged ? "Converged ✓" : "Running..."}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};
