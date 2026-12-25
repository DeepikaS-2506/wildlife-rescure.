# Phase 19 - Restart and Testing Report

## Tests Performed

### Level 1

- Loaded the Forest Stream level successfully.
- Verified the starter tutorial appears on entry.
- Verified WASD and arrow-key movement changes the ranger position.
- Verified movement is blocked by environmental collision rules.
- Verified the cottontail can be scanned and rescued with the matching crate.
- Verified rescue score and rescue count update after success.
- Verified the restart button reloads the level and resets the score and rescue count.

### Level 2

- Loaded the Coastal Wetlands level successfully.
- Verified the ranger moves with keyboard controls.
- Verified a switch can be activated in range.
- Verified power cells decrease after switch activation.
- Verified the switch count, score, and progress bar update.
- Verified the supply station refills depleted power cells.
- Verified the restart button resets switches, rescues, hearts, timer, resources, score, and progress.

### Outcome Screens

- Tested victory content after setting all win conditions.
- Tested the Game Over screen for the zero-heart failure path.
- Confirmed replay and return controls are visible.

## Status

Both levels loaded without a blocking browser error during the smoke tests. Movement, rescues, switches, resources, HUD updates, outcomes, and restart behavior are functional.

# Phase 20 - Final Integration Report

## Integrated Features

- Level 1 Forest Stream HTML5 Canvas gameplay
- Level 2 Coastal Wetlands HTML5 Canvas gameplay
- Shared visual style and responsive layout
- Player movement and collision systems
- Animal rescue interactions
- Environmental switch and gate mechanics
- Limited resources and supply refill station
- Tide hazard and heart damage
- Live score, timer, elapsed time, mission progress, and resources
- Victory and Game Over states
- Replay controls and return navigation

## Browser Checks

- Level 1 loads through [index.html](index.html).
- Level 2 loads through [level2.html](level2.html).
- Level 1 can proceed to Level 2 after the level-completion flow.
- Level 2 can return to Forest Stream.
- Shared CSS loads in both levels.
- JavaScript initializes both canvases and updates the HUD.

## Final Status

The Wildlife Rescue 2D game is integrated and playable in either browser level, with restart and testing controls included.

## Phase 20 Browser Verification

- Forest Stream loaded at `index.html` with the 8-minute timer and Canvas scene.
- Coastal Wetlands loaded at `level2.html` with the 10-minute timer and switch HUD.
- Level navigation links and shared CSS/JavaScript assets are connected.
- Restart controls reset active Level 1 and Level 2 state.
- Victory and Game Over panels were tested for the outcome paths.

## Phase 21 - Player Direction Verification

- Level 1 right movement sets the ranger facing right.
- Level 1 left movement flips the ranger facing left.
- Up movement uses the ranger back-facing pose.
- Down movement uses the forward-facing pose.
- Releasing movement keys preserves the most recent facing direction.
- Level 2 uses the same explicit direction state and horizontal face correction.

## Phase 22 - Movement and Rescue Control Verification

- Arrow Right moves the ranger right and sets right-facing direction.
- Arrow Left moves the ranger left and sets left-facing direction.
- Arrow Up moves the ranger up and sets up-facing direction.
- Arrow Down moves the ranger down and sets down-facing direction.
- The Level 1 spawn point is outside environmental collision.
- E does not change the player position.
- Level 1 E performs scanner/rescue interaction.
- Level 2 E rescues injured shoreline animals only.
- Level 2 Enter activates switches and uses the supply station.

## Phase 23 - Rescue Kits and Forest Environment Verification

- Added species-care first-aid kits near the rabbit, fawn, bird, and fox.
- Verified the rabbit care kit can be collected with E.
- Verified kit collection adds to the rescue score.
- Verified the matching animal rescue is only allowed after the kit is collected.
- Added a wooden river bridge and preserved stepping-stone crossing as a fallback.
- Added fern, mushroom, flower, and natural decoration details to the forest.

## Phase 24 - E Rescue and Safe River Crossing Verification

- First-aid kit collection uses E.
- Giving a matching kit to an injured animal uses E.
- A second E confirmation completes the rescue.
- Removed stepping-stone crossing as a river route.
- The wooden bridge is the only permitted river crossing corridor.
- Testing confirmed the ranger can cross from x710 to x766 on the bridge route.
- Testing confirmed an off-bridge river position remains blocked.

## Phase 25 - Connected Safe Path Verification

- Added a continuous safe trail between Rescue Station, the Safe Bridge, and East Meadow.
- Added visible numbered checkpoint markers along the safe route.
- Verified Rescue Station checkpoint is not blocked.
- Verified the Safe Bridge checkpoint is not blocked.
- Verified East Meadow checkpoint is not blocked.
- Verified moving from the station along the safe trail is unobstructed.
- Verified an off-path river coordinate remains blocked.

## Phase 26 - Automatic E Rescue Verification

- First E near an injured animal scans it and displays target information.
- Second E automatically supplies the matching medicine/kit and completes the rescue.
- The rescued animal remains at its original position.
- A heart symbol and "RESCUED" label appear over the rescued animal.
- The visible safe path turns from west-to-east at the river bridge.

## Phase 27 - River Crossing and Level Difficulty Verification

- Rebuilt the bridge as a wide vertical crossing aligned to the river.
- Widened the bridge corridor for easy player movement.
- Removed fallen-log river blockers and four secondary rock/bush obstacles.
- Verified downward movement crosses from y300 to y426 on the bridge.
- Verified a position off the bridge remains blocked.

## Phase 28 - Bridge Collision Verification

- Added one shared bridge rectangle for rendering and collision.
- Verified the top bank coordinate is unobstructed.
- Verified the bridge center is unobstructed.
- Verified the bottom bank coordinate is unobstructed.
- Verified the player crossed from y240 to y425 over the bridge.
- Verified the player returned from y425 to y237 over the bridge.
- Verified a position outside the bridge remains blocked.

## Phase 29 - Letter Colour and Visibility Verification

- Added a shared dark-green heading and primary-text palette.
- Added a warm cream and high-contrast dark-green control palette.
- Verified the Forest Stream HUD and tutorial remain readable.
- Verified Coastal Wetlands HUD labels and Canvas callouts remain readable.
- Confirmed headings, body text, timers, and resource labels use consistent colours across both levels.

## Phase 30 - River Blockade and Free Movement Verification

- Removed bush and fallen-log collisions near the bridge and accessible trail.
- Reduced rock collisions to one off-trail position.
- Removed the picnic-table collision from accessible crossing areas.
- Retained the river boundary and the unrepaired stream gate as the designated blockades.
- Verified top bank, bridge center, bottom bank, letter area, and trail positions are unobstructed.
- Verified crossing from y240 to y425 over the bridge.
- Verified return crossing from y425 to y237 over the bridge.

## Phase 31 - Near-River Letter and Tree Accessibility Verification

- Added a collectible rescue letter beside the accessible near-river tree.
- Removed tree collision for the two near-river trees.
- Positioned the letter at x820, y620 on dry accessible ground.
- Verified the letter position is not terrain-blocked.
- Verified the near-river tree position is not terrain-blocked.
- Verified E collects the letter and updates the score.

## Phase 32 - Cleared Letter Tree Zone Verification

- Removed the near-river tree at x820, y620 from the forest tree list.
- Removed the nearby bush rendering at x860, y520.
- Removed all rock and waste collision checks inside the letter clear zone.
- Added a 100-pixel clear zone around the letter position.
- Verified letter, north, south, and east approach points are unobstructed.
- Verified only the actual river remains blocked to the west.
- Verified E collects the letter at x820, y620.

## Litter Position Verification

- Moved all six litter items below the injured fawn at y240.
- Positioned every litter item on open ground outside the river and other blocked areas.
- Kept litter spread apart so each piece remains individually visible and accessible.
- Verified all litter positions are not terrain-blocked.
- Verified E removes the litter.
- Verified litter count and score update after collection.
