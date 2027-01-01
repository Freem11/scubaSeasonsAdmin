import { fireEvent } from '@testing-library/react';

/**
 * Presses a submit button of a form in the order of a browser.
 *
 * The evaluation forms have two or three submit buttons. The click handler of a button records the button
 * in a state, and the submit handler of the form reads that state. In a browser, React renders between
 * the click and the submit, so the submit handler sees the state. `fireEvent.click` sends the two events
 * with no render between them. This helper sends the click with no submit, lets React render, then sends the submit.
 */
export const pressSubmitButton = (button: HTMLElement): void => {
  const form = button.closest('form');
  if (!form) {
    throw new Error('The button is not in a form.');
  }
  button.addEventListener('click', (event) => event.preventDefault(), { once: true });
  fireEvent.click(button);
  fireEvent.submit(form);
};
