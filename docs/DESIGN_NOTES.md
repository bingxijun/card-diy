# Design notes

## Product idea

Card DIY turns a familiar business card into a small interactive object. Editing and presentation use the same data, so the user is never designing a static thumbnail that behaves differently in the final view.

## Visual system

- **Black:** the neutral stage and professional card surface.
- **Electric lime:** actions, selection, energy, and creator personality.
- **Xiaohongshu red:** the original Card DIY “D” mark and product recognition.
- **White:** legibility, export clarity, and the clean logo canvas.

## Logo concept

The logo combines two overlapping cards with a red “D”:

- two layers represent the independent front and back;
- the rounded geometry refers to physical cards and mobile UI;
- the open counter inside the “D” acts like a framed content area;
- the white square background keeps the mark usable in repository avatars, app icons, and Builder Hub.

## Interaction principles

1. A small gesture should create a small visual response.
2. Flipping must require deliberate horizontal travel.
3. Reflection follows the pointer without blocking content.
4. User content must remain readable before visual effects.
5. Every mobile overlay needs a host-controlled safe region, even when `env(safe-area-inset-top)` reports zero.

