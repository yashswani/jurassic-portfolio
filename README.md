# Jurassic Portfolio

An interactive, dinosaur-themed personal portfolio built with web technologies and 3D scene rendering.

This project combines:
- A cinematic 3D portfolio world where a T-Rex explores resume sections
- A playful "Dino Link" profile portal
- A mini-game: "T-Rex vs Raptors"

## Highlights

- 3D interactive portfolio using Three.js
- Keyboard-driven navigation with animated dinosaur movement
- Contextual resume panels (education, experience, projects, skills)
- Sound effects and proximity-based interactions
- Separate mini-game mode with score, lives, and special attack
- Mobile-friendly HTML/CSS layout on supporting pages

## Project Structure

```text
jurassic-portfolio/
|-- index.html                 # Main 3D interactive portfolio
|-- scripts.js                 # Main Three.js logic and interactions
|-- styles.css                 # Main portfolio styling
|-- DinoLink.html              # Social/profile link page
|-- myphoto.jpeg               # Profile image used in DinoLink
|-- ytmp3free...mp3            # Roar sound effect
`-- T Rex vs Raptors/
    |-- index.html             # Mini-game page
    |-- scripts.js             # Mini-game logic
    `-- style.css              # Mini-game styling
```

## Controls

### Main Portfolio (`index.html`)

- Arrow Up/Down: Move around the circular path
- Arrow Left/Right: Shift lanes
- Tab: Toggle info panel visibility

Special transitions:
- Move outward beyond the road edge to open `DinoLink.html`
- Move inward beyond the inner edge to enter `T Rex vs Raptors/index.html`

### Mini-Game (`T Rex vs Raptors/index.html`)

- Arrow Up/Down: Move T-Rex vertically
- Space: Chomp nearby raptors
- Enter: Trigger special attack when ready

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6)
- Three.js (CDN)
- Tailwind CSS (CDN, utility usage in main page)

## Quick Start

Because this is a static front-end project, you can run it in any simple local server.

### Option 1: VS Code Live Server

1. Open the repository in VS Code.
2. Start Live Server on `index.html`.
3. Play from the main portfolio scene.

### Option 2: Python HTTP server

```bash
cd jurassic-portfolio
python3 -m http.server 5500
```

Then visit: `http://localhost:5500`

## Notes

- External image assets in the mini-game are loaded from hosted URLs.
- If audio does not autoplay, browser interaction policies may require a key press/click first.
- For production deployment, review and replace third-party assets with licensed/self-owned files if needed.

## Deployment Ideas

This project can be deployed easily on:
- GitHub Pages
- Netlify
- Vercel (static hosting)

## Author

Yashswani Soni
- GitHub: https://github.com/yashswani
- LinkedIn: https://linkedin.com/in/yashswani-soni-09646a2ab

---

If you like creative portfolios, feel free to fork this project and adapt the world, dinosaurs, and interactions for your own story.
