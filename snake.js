// Game rules only: no drawing and no page access, so tests.html can check them.
const Snake = (() => {
  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const same = (a, b) => a.x === b.x && a.y === b.y;

  // Picks a random free cell, or null when the snake fills the board.
  function placeFood(size, snake, random = Math.random) {
    const free = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!snake.some((part) => same(part, { x, y }))) free.push({ x, y });
      }
    }
    return free.length ? free[Math.floor(random() * free.length)] : null;
  }

  function create(size = 20, random = Math.random) {
    const mid = Math.floor(size / 2);
    const snake = [0, 1, 2].map((i) => ({ x: mid - i, y: mid }));
    return {
      size,
      snake,
      direction: "right",
      food: placeFood(size, snake, random),
      score: 0,
      status: "playing",
    };
  }

  // Ignores a reversal, which would run the snake straight into its own neck.
  function turn(state, direction) {
    const next = DIRECTIONS[direction];
    const now = DIRECTIONS[state.direction];
    if (!next || (next.x === -now.x && next.y === -now.y)) return state;
    return { ...state, direction };
  }

  function step(state, random = Math.random) {
    if (state.status !== "playing") return state;

    const move = DIRECTIONS[state.direction];
    const head = { x: state.snake[0].x + move.x, y: state.snake[0].y + move.y };
    const eating = state.food !== null && same(head, state.food);

    // The tail moves away this turn unless the snake is growing.
    const body = eating ? state.snake : state.snake.slice(0, -1);
    const hitWall =
      head.x < 0 || head.y < 0 || head.x >= state.size || head.y >= state.size;
    if (hitWall || body.some((part) => same(part, head))) {
      return { ...state, status: "lost" };
    }

    const snake = [head, ...body];
    if (!eating) return { ...state, snake };

    const food = placeFood(state.size, snake, random);
    return {
      ...state,
      snake,
      food,
      score: state.score + 1,
      status: food ? "playing" : "won",
    };
  }

  return { create, turn, step, placeFood };
})();
