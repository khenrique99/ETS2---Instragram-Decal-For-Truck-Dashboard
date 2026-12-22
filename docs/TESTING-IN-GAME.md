# In-game test script (English)

Record each result and paste it in the PR (or a comment). Game: ETS2 1.62.x (note the exact version), Steam, 64-bit.
Truck pack: *Pack Acessórios dos Volvos FH5* (Tonho Nunes), with the **"2026 Facelift robust"** cab (`24_gt` interior).

> The user confirmed the fixed patch looked correct in-game. Direct HTML generation was validated in the browser; also test the generated SCS in-game. If the result differs, **the real result wins** — write down what you saw.

## Setup

1. Run `node tools/serve.js`, open <http://localhost:8080/gerador.html>, pick the truck, select its pack `.scs` and enter a username.
2. Click **Gerar mod (.scs)** and save `Insta_Sticker_Fixo_<truck>_test123.scs` in `Documents\Euro Truck Simulator 2\mod`.
3. In the Mod Manager, enable the pack and fixed mod, in that order. Keep the old `Insta_Sticker_Volante_...` accessory disabled.
4. Start the game with `-nointro -developer` and load the profile.
5. Keep `Documents\Euro Truck Simulator 2\game.log.txt` at hand. Search for `instafixed`, `24_gt.pmg`, `24_gt.pmd`, `error` and `warning`.
   Note any line that mentions the mod.

## Items

| # | What to do | Expected | OK? |
|---|---|---|---|
| 1 | Load the profile with the pack and fixed patch active | The game starts without crashing; no related errors in `game.log.txt` | |
| 2 | Check the Mod Manager | `Insta_Sticker_Fixo_test123.scs` is active; the old accessory is disabled | |
| 3 | Enter the 2026 Facelift robust cab without buying an accessory | The decal is already **fixed behind the steering column**, aligned with the wheel | |
| 4 | Read the decal | `@test123` reads left to right (not mirrored/flipped); Instagram icon is on the left | |
| 5 | Compare with the simulation (`tools/render.js`, `driver` view) | Similar position and size; note any offset with a screenshot | |
| 6 | Move the camera (sideways, above and up close) | The decal follows the surface without clipping, floating or *z-fighting* | |
| 7 | Inspect the material | Correct colors, no excessive reflection or dark halo | |
| 8 | Install a mug or another dashboard decoration | The decal remains fixed and does not occupy that decoration's slot | |
| 9 | Switch between robust, dynamic and progressive variants of interior 24 | The decal appears in the same area in all three | |
| 10 | Save, reload and drive | The decal stays in place without a noticeable FPS drop | |
| 11 | Generate a new mod in the HTML (different username/size) and replace the fixed patch | New text/size appears; keep only one fixed patch active | |

## Other FH5 cabs and additional Scania checks

The generated FH5 mod carries six interiors; only `24_gt` was confirmed. Repeat items 3, 4, 6 and 9 in the other cabs and record the result. The user confirmed the Scania NTG decal on the dashboard panel near the speedometer; record each cab below if not already tested individually:

| Interior | Cab to pick in-game | Item 3 (fixed and aligned) | Item 6 (no floating/burying) |
|---|---|---|---|
| `24_gt_xl` | 2026 Facelift, **high** (h3, aero or 8x4) | | |
| `24_slp` | 2026 Facelift, **low** (h1) | | |
| `gt` | FH5 **2021**, mid (h2) | | |
| `gt_xl` | FH5 **2021**, high (h3 or 8x4) | | |
| `slp` | FH5 **2021**, low (h1) | | |
| `model` | Scania NTG, normal cab | Dashboard panel near the speedometer | |
| `model_super` | Scania NTG, Super cab | Dashboard panel near the speedometer | |

In `game.log.txt` also search for `24_gt_xl.pmg`, `24_slp.pmg`, `gt.pmg`, `gt_xl.pmg` and `slp.pmg`. For the 2021 interiors check the dyn, prog and fh16 variants (the 2026 ones also have rob).

## Volvo FH3/FH4 (test mods confirmed in-game)

The user confirmed that the FH3 and FH4 test mods worked in ETS2 1.62.4.2. The specific variants tested were not recorded; use the table to track coverage by cab. To regenerate a mod, start `node tools/serve.js`; the local server searches this computer's Steam libraries for `base_vehicle.scs` and reads the original interiors. No accessory pack or manual file selection is required. If it cannot find the installation, set `ETS2_GAME_DIR` before starting the server.

| Truck | Interior | In-game cab | Expected result |
|---|---|---|---|
| FH3 | `cab_ab` | EU, high | Decal fixed to the steering-column cover; no slot used |
| FH3 | `cab_c` | EU, low | Decal fixed to the steering-column cover; no slot used |
| FH4 | `gt_xl` | EU, high | Decal fixed to the steering-column cover; no slot used |
| FH4 | `gt` | EU, mid | Decal fixed to the steering-column cover; no slot used |
| FH4 | `slp` | EU, low | Decal fixed to the steering-column cover; no slot used |

UK variants are not covered. Check the position, text orientation, surface clearance and `game.log.txt` errors; local tests do not replace in-game validation.

## If something fails — what to send

For each failed item, note and send:

1. **The item** (number) and what **happened** versus what was expected.
2. **ETS2 version** and **pack version** (Tonho Nunes); which **cab variant**.
3. The fixed `.scs` filename (or username, size, position and background from the generator).
4. The **`game.log.txt`**, with the lines that mention the mod (`instafixed`, `24_gt.pmg`, `24_gt.pmd`, `error`).
5. A **screenshot** of the cab, from the front and from the side.

### Quick hints

| Symptom | Likely cause | What to try |
|---|---|---|
| Decal appears as a shop item | The old accessory is still active | Disable it and leave only `Insta_Sticker_Fixo_...scs` active |
| Decal is missing | Patch or pack model did not load | Search the log for `instafixed`, `24_gt.pmg` and `24_gt.pmd` |
| Decal is misplaced | In-game camera/model differs from measurements | Send front and side screenshots, cab variant and `game.log.txt` |
| Decal mirrored/flipped | Texture direction | Send a screenshot (it is a generator bug) |
| Game crashes on load | Model invalid for the game | Send the **whole** `game.log.txt` |

## Without the game

The automated tests and the simulation run without the game (they need the pack — see [`ENGINEERING.md`](ENGINEERING.md#como-rodar-os-testes)):

```powershell
node tools/test_mod.js <24_gt.pmg> <24_gt.pmd> <a.pmg> <a.pmd> <output.scs>   # must end with "TUDO OK"
STK_MODEL="<x.pmg>|<x.pmd>" node tools/render.js <pack> <24_gt.pmg> <24_gt.pmd> tools/sticker_b.png output.png driver --noplate
```

They confirm the file is consistent and the computed position, **not** that the game accepts the model.
