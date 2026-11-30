# In-game test script (English)

Record each result and paste it in the PR (or a comment). Game: ETS2 1.62.x (note the exact version), Steam, 64-bit.
Truck pack: *Pack Acessórios dos Volvos FH5* (Tonho Nunes), with the **"2026 Facelift"** cab (`24_slp` interior).

> **This mod has never been tested inside the game.** The "Expected" column comes from measurements of the dashboard model and from a simulation
> (`tools/render.js`), not from real observation. If the result differs, **the real result wins** — write down what you saw.

## Setup

1. Open [`gerador.html`](../gerador.html), type a username (e.g. `test123`), keep size and position at the defaults and click **Gerar mod (.scs)**.
   For a test without the generator, use the example in [`dist/`](../dist/).
2. Copy the `.scs` into `Documents\Euro Truck Simulator 2\mod`.
3. In the game, open the profile's **Mod Manager** and enable **first** the Tonho Nunes pack and **then** `Insta Sticker FH5 - @test123`
   (recommended order; the mod does not override any pack file, so the order may not matter — if the item is not listed in the shop, **try the reverse order and note the result**).
4. Start the game with `-nointro -developer` (more verbose log) and load the profile.
5. Keep `Documents\Euro Truck Simulator 2\game.log.txt` at hand. Search for `insta_tag`, `instasticker`, `addon_hookup`, `.pmg`, `error` and `warning`.
   Note any line that mentions the mod.

## Items

| # | What to do | Expected | OK? |
|---|---|---|---|
| 1 | Load the profile with both mods active | The game starts without crashing; `game.log.txt` has no error mentioning the mod | |
| 2 | Look at the Mod Manager | **Insta Sticker FH5 - @test123** is listed and active | |
| 3 | Go to the **tuning shop** with the pack's Volvo FH5 (2026 Facelift cab) and open the dashboard decorations (where the mug, wallet, etc. are) | The **Instagram @test123** item is listed, **with an icon** | |
| 4 | Install the item | It installs without errors or crashes | |
| 5 | Leave the shop and enter the cab (default driver camera) | The decal appears on the **dark band just below the instrument cluster screen**, centered | |
| 6 | Read the decal | `@test123` reads left to right (**not mirrored, not upside down**); the Instagram icon is on the left | |
| 7 | Compare with the simulation (`tools/render.js`, `driver` view) | Similar position and size. Note whether it is **higher, lower, sideways, bigger or smaller** (with a screenshot) | |
| 8 | Move the camera with the mouse (look sideways, from above, up close) | The decal **follows the surface**: no buried parts, no floating, no flicker (*z-fighting*) | |
| 9 | Inspect the material up close | Correct colors, no exaggerated shine/reflection; no black halo on the edges (in "no background" mode) | |
| 10 | Uninstall the item in the shop | It leaves cleanly; the game keeps working | |
| 11 | Install it again, **save** and **reload** the game | The decal stays installed in the same position | |
| 12 | Test the pack's other 24 cab variants (fh16, prog, rob, dyn) | The decal appears in the same position in all of them | |
| 13 | Also install a dashboard decoration (mug, wallet…) | **Expected:** they do not coexist (same `set_dashbrd` hookup). Note what happens (one replaces the other? error?) | |
| 14 | Performance: drive and look at the dashboard | No noticeable FPS drop | |
| 15 | Generate **another** `.scs` with a different username and swap the file in the `mod` folder | The new text shows up (one mod at a time: the new one replaces the old) | |
| 16 | Generate with **8 cm** and then **16 cm** width, and with the height set to "bottom" | The decal changes as the generator preview shows, without leaving the band | |
| 17 | Generate with a **transparent background** and white text | Reads well on the black plastic; no odd outline | |
| 18 | Change the interior camera (FOV/seat position, if the game allows) | No strong distortion; if the decal looks stretched on the ramp, note it | |

## If something fails — what to send

For each failed item, note and send:

1. **The item** (number) and what **happened** versus what was expected.
2. **ETS2 version** and **pack version** (Tonho Nunes); which **cab variant**.
3. The **`.scs`** used (or the username, size, position and background chosen in the generator).
4. The **`game.log.txt`**, with the lines that mention the mod (`insta_tag`, `instasticker`, `addon_hookup`, `.pmg`, `error`).
5. A **screenshot** of the cab, from the front and from the side.

### Quick hints

| Symptom | Likely cause | What to try |
|---|---|---|
| Item not listed in the shop | Mod order, or the game did not read the accessory registration | Check both mods are active, try the reverse order; search the log for `addon_hookup` |
| Item listed without an icon | Icon problem (`material/ui/accessory/insta_tag.*`) | Note it and send the log |
| Item listed, but **nothing on the dashboard** | The model did not load (`.pmg`/`.pmd`) or sits outside the view | Search the log for `.pmg`/`.pmd` and `insta_sticker`; send a dashboard screenshot |
| Decal in the wrong place | Estimated camera position, another cab variant or another interior | Screenshot + variant; adjust in the generator |
| Decal mirrored/flipped | Texture direction | Send a screenshot (it is a generator bug) |
| Game crashes on load | Model invalid for the game | Send the **whole** `game.log.txt` |

## Without the game

The automated tests and the simulation run without the game (they need the pack — see [`ENGINEERING.md`](ENGINEERING.md#como-rodar-os-testes)):

```powershell
node tools/test_mod.js <24_slp.pmg> <24_slp.pmd> <a.pmg> <a.pmd> <output.scs>   # must end with "TUDO OK"
STK_MODEL="<x.pmg>|<x.pmd>" node tools/render.js <pack> <24_slp.pmg> <24_slp.pmd> tools/sticker_b.png output.png driver --noplate
```

They confirm the file is consistent and the computed position, **not** that the game accepts the model.
