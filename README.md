# Jelly Smash

A two-player volleyball game that runs in the browser. Mango and Blueberry, two jelly creatures, battle it out on a wooden deck with a lime slice as the ball, under a cyan sky and a laughing sun.

## Getting started

1. Unzip the archive and keep the files together.
2. Open `index.html` in your web browser.
3. Press **Space**, click the court or press **A** on a gamepad to start.

There is nothing to install or build. The game uses the Fredoka font from Google Fonts and falls back to a system font when offline.

## Controls

### Keyboard

| Action | Mango (left) | Blueberry (right) |
| --- | --- | --- |
| Move | A / D | ← / → |
| Jump | W | ↑ |

Movement keys follow their physical position, so Mango uses Q / D / Z on a French AZERTY keyboard.

| Key | Effect |
| --- | --- |
| Space or Enter | Start, or play again after a match |
| P or Escape | Pause or resume |
| R | Restart |
| M | Mute or unmute |

### USB gamepads

The first gamepad detected controls Mango and the second controls Blueberry. Press any button after plugging one in so the browser can detect it.

| Action | Input |
| --- | --- |
| Move | Left stick or D-pad |
| Jump | Face buttons, D-pad up or left stick up |
| Start or play again | A or Start |
| Pause or resume | Start |

Button layouts vary between generic gamepads, so some inputs may differ on your model.

## Rules

- Every rally scores a point.
- The first player to reach 15 points with a 2-point lead wins.
- Each side may touch the ball up to 3 times. A fourth touch gives the point to the opponent.
- A ball landing on your side gives the point to the opponent.
- The winner of a rally serves next. To serve, jump into the floating ball.

## Sound

Sound effects are generated with the Web Audio API, so there are no audio files. Browsers only enable sound after a click or a key press.

## Project structure

| File | Content |
| --- | --- |
| `index.html` | Page layout and on-screen instructions |
| `style.css` | Page styling, including light and dark themes |
| `script.js` | Game loop, physics, input, drawing and sound |
| `README.md` | This file |

## Customisation

The main settings are constants near the top of `script.js`. Some names are in French.

| Constant | Meaning | Value |
| --- | --- | --- |
| `WIN` | Points needed to win | 15 |
| `R` | Player radius | 48 |
| `r` | Ball radius | 32 |
| `FILET` | Height of the net top, measured from the top of the screen (lower value means taller net) | 220 |
| `SOL` | Floor position | 400 |
| `NOMS` | Player names | Mango, Blueberry |
