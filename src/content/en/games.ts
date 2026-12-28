import type { GamesContent } from "@/core/content/types";

export const games: GamesContent = {
  heading: "Choose a game",
  intro:
    "Six games, from simple to advanced. Each one loads only when you open it, and your best score stays in your browser.",
  games: [
    {
      slug: "tic-tac-toe",
      name: "Tic-tac-toe",
      level: "easy",
      summary: "Three in a row against the computer.",
      how: "You are X and you start. Get three in a row, a column or a diagonal. Turn on the unbeatable computer if it feels too easy: it looks at every possible move.",
      search: {
        title: "Play Tic-Tac-Toe in React | Ganesh Bhatt",
        description:
          "Play tic-tac-toe against the computer, or try the unbeatable one that checks every move. A free browser game built in React by Ganesh Bhatt.",
      },
    },
    {
      slug: "memory-match",
      name: "Memory match",
      level: "easy",
      summary: "Find the eight pairs in as few turns as you can.",
      how: "Turn over two cards at a time. Matching cards stay open. Eight turns is a perfect game of 100 points, and each extra turn costs five.",
      search: {
        title: "Memory Match Card Game in React | Ganesh Bhatt",
        description:
          "Turn over the cards and find eight pairs in as few turns as you can. A free memory game for phone and computer, built in React by Ganesh Bhatt.",
      },
    },
    {
      slug: "number-merge",
      name: "Number merge",
      level: "medium",
      summary: "Slide equal numbers together until you reach 2048.",
      how: "Use the arrow keys or swipe. Every tile slides as far as it can, and two equal numbers become one. The game ends when nothing can move.",
      search: {
        title: "Number Merge: a 2048 Game in React | Ganesh Bhatt",
        description:
          "Slide equal numbers together and reach 2048, with the arrow keys or by swiping. A free puzzle game built in React and TypeScript by Ganesh Bhatt.",
      },
    },
    {
      slug: "snake",
      name: "Snake",
      level: "medium",
      summary: "Eat, grow and stay away from your own tail.",
      how: "Use the arrow keys, W A S D or swipe to turn. Each bite gives 10 points and makes you longer and faster. Walls and your own tail end the game.",
      search: {
        title: "Snake Game in React and Canvas | Ganesh Bhatt",
        description:
          "Play the classic snake game with the keyboard or by swiping. It gets faster with every bite. Built with React and canvas by Ganesh Bhatt.",
      },
    },
    {
      slug: "brick-breaker",
      name: "Brick breaker",
      level: "advanced",
      summary: "Keep the ball up and clear every level.",
      how: "Move with the mouse, your finger or the arrow keys. Click, tap or press Space to serve. Pale bricks need two hits, and each level is faster. You have three lives.",
      search: {
        title: "Brick Breaker Game in React and Canvas | Ganesh Bhatt",
        description:
          "Break the bricks, keep the ball up and clear faster levels with a mouse, a finger or the keyboard. Built with React and canvas by Ganesh Bhatt.",
      },
    },
    {
      slug: "sky-runner",
      name: "Sky runner 3D",
      level: "advanced",
      summary: "Fly between the mountains, dodge rocks and collect crystals.",
      how: "Steer with the mouse, your finger or the arrow keys. Each crystal is worth 25 points. You have three shields, and the ship flies faster the longer you last.",
      search: {
        title: "Sky Runner: a 3D Game in Three.js | Ganesh Bhatt",
        description:
          "Fly a ship between mountains, dodge rocks and collect crystals in 3D, right in the browser. Built with React and Three.js by Ganesh Bhatt.",
      },
    },
  ],
};
