# Chronoset Tools

Chronoset is a collection of practical time, date, and clock utilities designed to streamline common tasks for developers and remote workers.

From a DevOps cron expression visualizer, to a global timezone overlap scheduler for remote teams, to a distraction-free Pomodoro timer—Chronoset aims to replace your scattered browser tabs with a single, convenient digital toolkit.

## Features
- **Time Calculator:** Add, subtract, and manipulate days/hours/minutes with precision. Includes Epoch translation and age calculators.
- **Pomodoro Timer:** A dynamic, distraction-free focus timer that smoothly adapts to your screen layout with an embedded chime synthesizer.
- **Global Scheduler:** Drag-and-drop timezone overlay to find the exact optimal hours that sync with the awake hours of international teams.
- **DevOps Toolkit:** Convert, test, and translate complex Cron expressions and examine explicit next-run timestamps.
- **Countdown Tool:** A persistent widget builder to pin important upcoming metrics to your local dashboard.
- **Extras:** Features Swatch Internet Time and an adjustable metronome.

## Running Locally

Because this is a standalone React frontend, you'll need Node.js installed to run it locally. 

**Setup Instructions:**
1. Clone the repository and navigate into the folder:
   ```bash
   git clone https://github.com/edgevolt/chronoset-tools.git
   cd chronoset-tools
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the localhost URL in your browser to view the app!

## Tech Stack
React, Vite, pure CSS (No frameworks!), Luxon.
