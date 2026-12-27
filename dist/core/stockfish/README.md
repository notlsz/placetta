# Stockfish 19

The strongest chess engine there is, in the small build for browsers. It is a program of its own that sits beside Meg: she starts it, writes to it in plain text and reads its answers, the way any chess program does. Nothing in here is mixed into Meg's own code.

| What | Where it is from |
| --- | --- |
| `stockfish-19-lite-single.js`, `stockfish-19-lite-single.wasm` | [stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) by Nathan Rugg and Chess.com, taken from npm, not changed |
| What it was built from | [Stockfish 19](https://github.com/official-stockfish/Stockfish/tree/sf_19) by the Stockfish developers, with a small network by Chris Bao |
| The complete source of these two files | `licences/stockfish-source.tar.gz` in this repository, the same as commit `6ab3d63` of stockfish.js. `./build.js --single-threaded --lite` builds them |
| The licence | GNU General Public License, version 3, in `Copying.txt` |

```
2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c  stockfish-19-lite-single.js
ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de  stockfish-19-lite-single.wasm
```

Meg herself stays under the MIT licence. Whoever passes on this folder passes it on under the GPL. Take the folder away and she plays with what she taught herself.
