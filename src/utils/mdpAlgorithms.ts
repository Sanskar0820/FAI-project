import { MDP, AlgorithmState, Policy } from "@/types/mdp";

export function valueIteration(
  mdp: MDP,
  currentState: AlgorithmState,
  theta: number = 0.01
): AlgorithmState {
  const { states, actions, transitions, discountFactor } = mdp;
  const newValues: { [stateId: string]: number } = { ...currentState.values };
  const newPolicy: Policy = { ...currentState.policy };

  let maxDelta = 0;

  states.forEach((state) => {
    if (state.isTerminal) {
      newValues[state.id] = state.reward;
      return;
    }

    let maxValue = -Infinity;
    let bestAction = actions[0]?.id || "";

    actions.forEach((action) => {
      let actionValue = 0;

      // Get all transitions for this state-action pair
      const stateTransitions = transitions.filter(
        (t) => t.fromState === state.id && t.action === action.id
      );

      stateTransitions.forEach((trans) => {
        const nextState = states.find((s) => s.id === trans.toState);
        if (nextState) {
          actionValue +=
            trans.probability *
            (state.reward + discountFactor * (currentState.values[nextState.id] || 0));
        }
      });

      if (actionValue > maxValue) {
        maxValue = actionValue;
        bestAction = action.id;
      }
    });

    const delta = Math.abs(maxValue - (currentState.values[state.id] || 0));
    maxDelta = Math.max(maxDelta, delta);

    newValues[state.id] = maxValue;
    newPolicy[state.id] = bestAction;
  });

  return {
    iteration: currentState.iteration + 1,
    values: newValues,
    policy: newPolicy,
    isConverged: maxDelta < theta,
  };
}

export function policyEvaluation(
  mdp: MDP,
  policy: Policy,
  values: { [stateId: string]: number },
  theta: number = 0.01,
  maxIterations: number = 100
): { [stateId: string]: number } {
  const { states, transitions, discountFactor } = mdp;
  let currentValues = { ...values };

  for (let iter = 0; iter < maxIterations; iter++) {
    let maxDelta = 0;
    const newValues: { [stateId: string]: number } = {};

    states.forEach((state) => {
      if (state.isTerminal) {
        newValues[state.id] = state.reward;
        return;
      }

      const action = policy[state.id];
      let stateValue = 0;

      const stateTransitions = transitions.filter(
        (t) => t.fromState === state.id && t.action === action
      );

      stateTransitions.forEach((trans) => {
        const nextState = states.find((s) => s.id === trans.toState);
        if (nextState) {
          stateValue +=
            trans.probability *
            (state.reward + discountFactor * (currentValues[nextState.id] || 0));
        }
      });

      const delta = Math.abs(stateValue - (currentValues[state.id] || 0));
      maxDelta = Math.max(maxDelta, delta);
      newValues[state.id] = stateValue;
    });

    currentValues = newValues;
    if (maxDelta < theta) break;
  }

  return currentValues;
}

export function policyIteration(
  mdp: MDP,
  currentState: AlgorithmState
): AlgorithmState {
  const { states, actions, transitions, discountFactor } = mdp;

  // Policy evaluation
  const newValues = policyEvaluation(mdp, currentState.policy, currentState.values);

  // Policy improvement
  const newPolicy: Policy = {};
  let policyStable = true;

  states.forEach((state) => {
    if (state.isTerminal) return;

    const oldAction = currentState.policy[state.id];
    let maxValue = -Infinity;
    let bestAction = actions[0]?.id || "";

    actions.forEach((action) => {
      let actionValue = 0;

      const stateTransitions = transitions.filter(
        (t) => t.fromState === state.id && t.action === action.id
      );

      stateTransitions.forEach((trans) => {
        const nextState = states.find((s) => s.id === trans.toState);
        if (nextState) {
          actionValue +=
            trans.probability *
            (state.reward + discountFactor * (newValues[nextState.id] || 0));
        }
      });

      if (actionValue > maxValue) {
        maxValue = actionValue;
        bestAction = action.id;
      }
    });

    newPolicy[state.id] = bestAction;
    if (oldAction !== bestAction) {
      policyStable = false;
    }
  });

  return {
    iteration: currentState.iteration + 1,
    values: newValues,
    policy: newPolicy,
    isConverged: policyStable,
  };
}

export function qLearningStep(
  mdp: MDP,
  currentState: AlgorithmState,
  learningRate: number = 0.1,
  explorationRate: number = 0.1
): AlgorithmState {
  const { states, actions, transitions, discountFactor } = mdp;
  const qValues = currentState.qValues || {};

  // Initialize Q-values if needed
  states.forEach((state) => {
    if (!qValues[state.id]) {
      qValues[state.id] = {};
      actions.forEach((action) => {
        qValues[state.id][action.id] = 0;
      });
    }
  });

  // Pick a random non-terminal state
  const nonTerminalStates = states.filter((s) => !s.isTerminal);
  if (nonTerminalStates.length === 0) {
    return { ...currentState, isConverged: true };
  }

  const randomState =
    nonTerminalStates[Math.floor(Math.random() * nonTerminalStates.length)];

  // Choose action (epsilon-greedy)
  let selectedAction: string;
  if (Math.random() < explorationRate) {
    selectedAction = actions[Math.floor(Math.random() * actions.length)].id;
  } else {
    let maxQ = -Infinity;
    selectedAction = actions[0].id;
    actions.forEach((action) => {
      const q = qValues[randomState.id][action.id] || 0;
      if (q > maxQ) {
        maxQ = q;
        selectedAction = action.id;
      }
    });
  }

  // Get next state based on transition probabilities
  const stateTransitions = transitions.filter(
    (t) => t.fromState === randomState.id && t.action === selectedAction
  );

  if (stateTransitions.length === 0) return currentState;

  const rand = Math.random();
  let cumProb = 0;
  let nextStateId = randomState.id;

  for (const trans of stateTransitions) {
    cumProb += trans.probability;
    if (rand <= cumProb) {
      nextStateId = trans.toState;
      break;
    }
  }

  const nextState = states.find((s) => s.id === nextStateId);
  if (!nextState) return currentState;

  // Calculate max Q-value for next state
  let maxNextQ = 0;
  if (!nextState.isTerminal) {
    maxNextQ = -Infinity;
    actions.forEach((action) => {
      const q = qValues[nextStateId]?.[action.id] || 0;
      maxNextQ = Math.max(maxNextQ, q);
    });
  }

  // Q-learning update
  const oldQ = qValues[randomState.id][selectedAction];
  const reward = randomState.reward;
  const newQ = oldQ + learningRate * (reward + discountFactor * maxNextQ - oldQ);
  qValues[randomState.id][selectedAction] = newQ;

  // Update values and policy based on Q-values
  const newValues: { [stateId: string]: number } = {};
  const newPolicy: Policy = {};

  states.forEach((state) => {
    let maxQ = -Infinity;
    let bestAction = actions[0]?.id || "";

    actions.forEach((action) => {
      const q = qValues[state.id]?.[action.id] || 0;
      if (q > maxQ) {
        maxQ = q;
        bestAction = action.id;
      }
    });

    newValues[state.id] = maxQ;
    newPolicy[state.id] = bestAction;
  });

  return {
    iteration: currentState.iteration + 1,
    values: newValues,
    policy: newPolicy,
    isConverged: false,
    qValues,
  };
}
