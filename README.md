# Pathfinding Visualizer

🔗 Live Demo: https://pathfinder-dsa-eosin.vercel.app/

An interactive web application that visualizes pathfinding algorithms step-by-step on a 2D grid.

Built with pure HTML, CSS, and JavaScript — no frameworks, no libraries, and no installation required.

## Highlights
-Implemented BFS, DFS, Dijkstra, and A* from scratch

-Interactive grid with real-time algorithm visualization

-Recursive Division maze generation

-Movable start and end nodes

-Speed control for animations

-Live statistics panel and complexity analysis

-Fully responsive design with touch support

-Zero dependencies (pure HTML, CSS, JavaScript)
## Tech Stack
HTML5

CSS3

JavaScript (ES6+)

Built with vanilla HTML, CSS, and JavaScript. No external frameworks or libraries required.

## Algorithms Implemented
Algorithm	Time Complexity	Space Complexity	Shortest Path

BFS	O(V + E)	O(V)	Yes

DFS	O(V + E)	O(V)	No

Dijkstra	O((V + E) log V)	O(V)	Yes

A*	O(E log V) (typical)	O(V)	Yes

V = Total grid cells
E = Edges between adjacent cells

## Features
4 pathfinding algorithms with step-by-step animation

### Mode-based interaction:

-Draw Wall

-Erase

-Set Start Node

-Set End Node

Draggable start and end points

Speed control (Fast / Normal / Slow)

Random wall generator

Recursive Division maze generator

## Statistics panel:

-Nodes Visited

-Path Length

-Time Elapsed

Algorithm complexity table with live highlighting

Dark theme UI

Mobile and touch support
## Project Structure
pathfinding-visualizer/
├── index.html     # Grid layout, controls, complexity table
├── style.css      # Dark theme, grid styling, responsive layout
├── script.js      # Algorithms, maze generation, interactions
└── README.md      # Project documentation
## How to Use
1. Select a Mode

Choose one of the following:

Draw Wall — click or drag to place walls

Erase — click or drag to remove walls

Set Start — place the start node

Set End — place the destination node

2. Select an Algorithm

Choose from:

BFS

DFS

Dijkstra

A*

3. Choose Animation Speed
   
Fast

Normal

Slow

5. Run Visualization

Click Visualize and watch the algorithm explore the grid in real time.

## Algorithm Details

### BFS (Breadth-First Search)

Uses a Queue (FIFO)

Explores nodes level by level

Guarantees the shortest path on an unweighted grid

Best for: Finding the shortest path when all moves have equal cost.

### DFS (Depth-First Search)

Uses a Stack (LIFO)

Explores deeply before backtracking

Does not guarantee the shortest path

Best for: Determining whether a path exists.

### Dijkstra's Algorithm

Uses a Priority Queue (Min-Heap)

Expands the lowest-cost node first

Guarantees the shortest path

Best for: Weighted graphs and optimal pathfinding.

### A* Search

Uses a Priority Queue

Evaluation function:
f(n) = g(n) + h(n)

Where:

g(n): Cost from start to current node

h(n): Manhattan distance heuristic

Guarantees the shortest path

Typically explores fewer nodes than Dijkstra

Best for: Fast and optimal pathfinding.

## Performance Metrics

### The application tracks:

Total nodes visited

Final path length

Execution time

Algorithm complexity comparison

These metrics help visualize the trade-offs between different pathfinding approaches.
