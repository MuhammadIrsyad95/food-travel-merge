/** The buttons on the GIMBOT's face. */
export type HardwareButton = "up" | "down" | "left" | "right" | "a" | "b" | "start" | "select";

/** Whatever is on the console's screen takes the button presses. */
export interface Controls {
  press: (button: HardwareButton) => void;
  release: (button: HardwareButton) => void;
  /** the tap on a button has finished */
  click?: () => void;
}
