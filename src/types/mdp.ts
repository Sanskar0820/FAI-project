export interface State {
  id: string;
  x: number;
  y: number;
  reward: number;
  value: number;
  isTerminal: boolean;
}

export interface Action {
  id: string;
  name: string;
  dx: number;
  dy: number;
}

export interface Transition {
  fromState: string;
  action: string;
  toState: string;
  probability: number;
}

export interface Policy {
  [stateId: string]: string; // state -> action
}

export interface MDP {
  states: State[];
  actions: Action[];
  transitions: Transition[];
  discountFactor: number;
}

export type AlgorithmType = "value-iteration" | "policy-iteration" | "q-learning";

export interface AlgorithmState {
  iteration: number;
  values: { [stateId: string]: number };
  policy: Policy;
  isConverged: boolean;
  qValues?: { [stateId: string]: { [action: string]: number } };
}
