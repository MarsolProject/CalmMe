# Dante’s Dice Worlds • Garage Update

Explore two toy worlds, customize monster trucks and relax at Home. Play with a keyboard and mouse in a browser with WebGL.

For offline play, download and extract the repository, then open index.html in Edge or Chrome. Keep the files together. The online and offline versions use separate saves and radio playlists. Return to the same browser profile and address or file location to continue playing.

## Start playing

- Click Drive or press G to open the garage on a fresh save. Big Berry is free to borrow in every mode. Hatching it adds it permanently to the collection.
- Walk with WASD. Space jumps. Hold either mouse button and drag to look. The left and right arrows rotate the camera.
- In a vehicle, W accelerates, S brakes and reverses, A and D steer. Hold Shift while steering to slide. C centers the camera, F flips and R returns to the start. Drive straight up a wooden ramp to launch.
- G opens the garage. Pick a vehicle and a look slot. An unused slot starts with the current appearance. Drag and scroll to inspect it. Choose Save look or Save & drive before leaving or changing slots. Each vehicle has three slots. Cars get paint and names. Monster trucks also have rims, tires, suspension, designs, lights and exhausts.
- E opens eggs. Choose any missing friend or roll for a surprise. Both cost 10 coins by default. The reward saves as soon as you roll. Comfort offers free eggs. The Dice button is always free.
- Book opens the collection. Filter by type, favorite a find, drive, equip a companion or send a find to a stand at Home. The original name remains in the item description.
- Visit Home and select Room for the lift, display doors, lights, fan speed, trim and stands. Raising the lift brings you to the platform. Turn around to see the living room or use Room → Living room. Choose Sit on sofa to relax with your companion. Use Stand up or a movement key to get up. Room → Back to lift returns to the workshop. Leave Garage opens the map picker.
- Escape pauses or closes a menu. Menu → Settings has personal controls. Family settings holds all three play modes and reward controls. Set Motion to zero for reduced animation.

## Exploring

Menu → Discoveries shows five optional Valley activities. Jump through a gold hoop, investigate a crystal cave, drive through the wash, visit the northwest summit or collect the hidden platform gem. Rewards add new truck options. The violet switches turn green and stay activated, even after changing modes. Adventure has a second switch.

Use H or Hint outdoors to choose a target. Arrows and dots point toward the destination. They do not detect obstacles. Pick Hide hint to clear them. Velocity Hills costs 30 coins to unlock permanently. Cyan pads give speed and pink pads bounce.

## Velocity Hills

Choose Menu → Worlds → Velocity Hills. Hold W from the starting point to ride Sunrise spiral. Enter any of three loops from either end, on foot or in a vehicle. Follow the road into a checkered stripe. Steering follows the track through the inversion. W speeds up and S slows down. Releasing the controls lets you coast safely out of the loop. The camera stays upright. R returns you to the entrance area.

Cyan chevrons boost speed. Pink springs launch you upward. The spring south of the floating garden also guides you onto it. Use Hint to point to springs, loop entrances and secret areas. The original violet switches unlock the garden gem. Check Menu → Discoveries to find four optional garage cosmetics. Try driving behind a waterfall, exploring the pink grove, riding a loop and reaching the floating garden.

## Save behavior

The game keeps the original browser storage key CalmMe.Dante.v1. When upgrading an existing pre-Garage profile, the first launch stores an additional snapshot at CalmMe.Dante.v1.beforeGarage in the same browser. An unreadable profile or a conflicting write from another tab prevents saving. Use one game tab. A local snapshot cannot protect against clearing site data, private browsing or losing the browser profile.

## Development

- config.js defines defaults, collectibles, truck differences and discoveries. Append items and worlds to preserve existing numeric IDs.
- models.js builds original 3D models. driving.js handles steering, suspension and camera placement.
- valley.js contains the terrain, roads and ramps. workshop.js contains the Home interior, activities, and hints. velocity.js defines terrain, hidden rooms and loop movement. Extend build() and movement boundaries in game.js when adding a new world.
- menus.js and garage.css define the interface. Three.js is bundled under THREE-LICENSE.txt.
- Optional checks require Node, Playwright and Edge. Run node test.cjs from this directory. The checks use isolated profiles, including a simulated pre-update save, and write valley.png, truck.png, home.png, garage.png, hills.png and loop.png.

## Living room air conditioner

Click the wall unit, choose Air Conditioner at Home, or press T. Switch the power on, choose Low, Medium or High, adjust the temperature from 16 to 30 °C and toggle Swing. The temperature setting changes the display and airflow color. The controller remembers its own sound volume and settings separately from the garage fans. Motion at zero shows a still breeze. The simulated A/C does not connect to real appliances.

Offline field recording in aircon.mp3 is [ambient low hum (aircon) by TimBahrij](https://freesound.org/people/TimBahrij/sounds/234918/), released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

## Driving sound and radio

Cars and trucks idle quietly and rev as you accelerate. Adjust Engine and Music independently under Menu → Settings. Set either slider to zero to mute it.

Press M or choose Menu → Radio → Add music to select one or more local audio files you have permission to use. The radio repeats the playlist in order, with controls to pause, skip, select or remove tracks. Music is not bundled. The playlist is stored separately from game progress in this browser's local storage (IndexedDB). Removing tracks leaves your original files alone. After reopening the game, click or press a key to allow playback.

The offline engine loop in engine.mp3 uses [AndrewAlexander's engine recording](https://freesound.org/people/AndrewAlexander/sounds/369053/), released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
