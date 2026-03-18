# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-file browser game: `tictactoe.html`. No build tools, no dependencies, no server required — open directly in a browser.

## Git Workflow

After every meaningful change, commit and push to GitHub:

- `git add <files>` — stage only relevant files
- `git commit -m "..."` — short imperative subject line (e.g. `Fix win detection for diagonal`, `Add score reset button`)
- `git push` — always push immediately after committing

Never batch unrelated changes into one commit. Each commit should represent one logical change so history stays clean and reversible.

## Architecture

Everything lives in one HTML file with three sections:

- **CSS** (`<style>`): Dark theme with color scheme — `#e94560` (red, player X), `#a8dadc` (teal, player O), `#1a1a2e`/`#16213e`/`#0f3460` (dark blues for background/cells).
- **HTML**: Static 3×3 grid of `.cell` divs with `data-i` attributes (0–8), a status line, score display, and restart button.
- **JS** (`<script>`): Vanilla JS with no frameworks. Key state: `board` (9-element array), `current` (active player), `over` (game ended flag), `score` object. `WINS` is a constant array of all 8 winning index combinations. Logic flow: `handleClick` → `checkWin` → update score/status → `init` to reset.
