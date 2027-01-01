import type { GamesContent } from "@/core/content/types";

export const games: GamesContent = {
  heading: "Choose a game",
  intro:
    "Seven games: the 3D battle and the 3D flight first, then from simple to advanced. Choose easy, medium or hard before you play. Each game loads only when you open it, and your best score in each mode stays in your browser.",
  games: [
    {
      slug: "last-standing",
      name: "Last one standing 3D",
      level: "advanced",
      summary: "You and your gun against twenty bots. Stay inside the circle and beat them all.",
      how: "Move with W A S D and aim with the mouse. Hold the left button to shoot and the right button to look through the scope, and turn the wheel to zoom. The O key or the scope button opens the scope too, and each press zooms closer. Press R to reload and Esc to pause. Press P to run faster and P again to walk. Doors open as you reach them and close behind you, and two shots break a door or a window. Houses have one to four floors: take the stairs up to the flat roof. Walk over a bag to carry medkits and drinks, then press 3 for a medkit (70% life) or 4 for a drink (25% life). You carry two guns: change with 1, 2 or Q, and press F next to a gun to take it. The M416 suits every distance, the AWM beats a bot with one shot from far away, the Groza is the fastest, and the S12K is a shotgun for close fights. Without a mouse, turn with the arrow keys, zoom with O and shoot with Space. On a phone, drag on the left side to walk, drag on the right side to aim, and use the round buttons to shoot, zoom, reload and change guns. Twenty bots are looking for you. A shot to the head does the most damage, and houses, crates and tree trunks stop bullets, so hide behind them. Walk over a bot you beat to take its gun, its bullets and 30% life. Every house has a gun and a box of bullets too, and the box fills up again after a while. Press E next to a car or a bicycle to ride it, steer with A and D, slow down with S, and press E again to get off. They are the yellow marks on the map, and a bicycle always waits where you start. Both are fastest on the roads. A car takes half the damage and knocks bots over, but they hear it coming, and you cannot shoot while you ride. The circle on the map gets smaller, and outside it you lose life. When ten bots are left they see further, react faster and shoot better. The last one standing wins.",
      search: {
        title: "Battle Royale 3D Game in Three.js | Ganesh Bhatt",
        description:
          "Take your gun, stay inside the shrinking circle and beat twenty bots in a free 3D battle royale game. Built with React and Three.js by Ganesh Bhatt.",
      },
    },
    {
      slug: "sky-runner",
      name: "Sky runner 3D",
      level: "advanced",
      summary: "Fly between the mountains, shoot the rocks and catch the water drops inside them.",
      how: "Steer with the mouse, your finger or the arrow keys. The gun fires by itself. Water drops fall only out of rocks you destroy: a big rock always has one, a small rock sometimes. Each drop makes the gun and the plane better, up to level 10, and every crash into a rock takes one level away. Big rocks need more hits. Black rocks are twice as strong and hurt twice as much: they break into smaller pieces, and those break again. Every 2,000 points the level goes up, with more and harder rocks, until 10,000. Every hit takes some life, a big rock more, and at 0% the plane crashes.",
      search: {
        title: "Sky Runner: a 3D Game in Three.js | Ganesh Bhatt",
        description:
          "Fly between mountains, break the rocks and catch their water drops to power up your gun in 3D, in your browser. Built with React and Three.js by Ganesh Bhatt.",
      },
    },
    {
      slug: "tic-tac-toe",
      name: "Tic-tac-toe",
      level: "easy",
      summary: "Three in a row against the computer.",
      how: "You are X and you start. Get three in a row, a column or a diagonal. On easy the computer often slips, on medium only sometimes. On hard it looks at every possible move and cannot be beaten.",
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
      how: "Turn over two cards at a time. Matching cards stay open. Eight turns is a perfect game of 100 points, and each extra turn costs three on easy, five on medium and eight on hard. The harder the mode, the sooner a wrong pair closes.",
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
      summary: "Drop even numbers, join equal ones and use the bonus.",
      how: "Even numbers fall from the top. Tap the column where each one should land, or aim with the arrow keys. Equal numbers that touch join, double and score. Now and then you get a bonus: press it and choose any two numbers to merge. The game ends when every column is full.",
      search: {
        title: "Number Merge Drop Game in React | Ganesh Bhatt",
        description:
          "Drop even numbers into columns, join equal ones and use a bonus to merge any two. A free number puzzle built in React by Ganesh Bhatt.",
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
      how: "Move with the mouse, your finger or the arrow keys. Click, tap or press Space to serve. Pale bricks need two hits, and each level is faster. You have five lives on easy, three on medium and two on hard.",
      search: {
        title: "Brick Breaker Game in React and Canvas | Ganesh Bhatt",
        description:
          "Break the bricks, keep the ball up and clear faster levels with a mouse, a finger or the keyboard. Built with React and canvas by Ganesh Bhatt.",
      },
    },
  ],
};
