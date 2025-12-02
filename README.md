# Habit Calendar

A minimalist, dark-themed habit tracking calendar app. Track multiple habits with customizable settings per habit.

## Features

- **Multiple Habits**: Create, rename, and delete habits
- **Per-Habit Settings**: Each habit can have its own max checks per day and color
- **Interactive Calendar**: Click days to toggle checks (1-10 times per day)
- **Month Navigation**: Navigate between months easily
- **Local Storage**: All data is saved locally in your browser
- **Responsive Design**: Works on desktop and mobile

## How to Use

1. **Add Habits**: Click the `+` button next to the habit tabs
2. **Rename Habits**: Double-click a habit tab
3. **Delete Habits**: Right-click a habit tab
4. **Track**: Click on any day to add/remove checks for the active habit
5. **Adjust Max Checks**: Use the `-` and `+` buttons to set how many times you can check per day
6. **Navigate**: Use month navigation arrows or click today button

## Getting Started

Simply open `index.html` in your web browser. No installation or dependencies required!

## Files

- `index.html` - Main HTML structure
- `styles.css` - Dark theme styling
- `script.js` - Application logic and state management

## Data Structure

All data is stored in localStorage under the key `habitCalendarState_v1`:

```javascript
{
  habits: [
    { name: "Exercise", maxChecks: 1, color: "#38bdf8" },
    { name: "Shampoo", maxChecks: 1, color: "#38bdf8" },
    ...
  ],
  checks: {
    "Exercise": { "2025-12-02": 1, "2025-12-03": 2, ... },
    ...
  }
}
```
