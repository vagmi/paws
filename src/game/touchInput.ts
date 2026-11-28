// Shared state written by the on-screen touch controls (React) and read by the
// Phaser scene every frame, right next to the keyboard.
export const touchInput = {
  left: false,
  right: false,
  jumpHeld: false,
  jumpPressed: false, // one-shot, consumed by the scene
  shootHeld: false,
  shootPressed: false, // one-shot, consumed by the scene
};

export function resetTouchInput() {
  Object.assign(touchInput, { left: false, right: false, jumpHeld: false, jumpPressed: false, shootHeld: false, shootPressed: false });
}
