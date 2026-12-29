# Couch Blocks

A Tetris-style game: one device is the screen, a phone is the remote.

Play: https://wrenchh09090.github.io/couch-blocks/

## Online, no sign-in

Put `index.html`, `game.js` and `peerjs.min.js` on any https host, such as GitHub Pages.
Open the page on both devices, pick Screen on one and Remote on the other, and type the four-digit code.
The free public PeerJS service introduces the devices; button presses then go straight between them.

## Over your own Wi-Fi, no internet, no sign-in

On any computer with Node.js on the same Wi-Fi:

    node server.js

Open the printed address on both devices. Tap the screen in the list, or type its code.

`node test.js` checks the game rules. PeerJS 1.5.5 is included under the MIT licence (`peerjs.LICENSE.txt`).
