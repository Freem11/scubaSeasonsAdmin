import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SeaLifePhoto } from '../../../shared/entities/seaLifePhoto';
import { pressSubmitButton } from '../../../test/forms';
import { Form } from './form';
import SeaLifePhotoEvalView from './view';

// One waiting sea-life photo. Invented values.
const photoRecord: SeaLifePhoto = {
  id:          42,
  created_at:  '2025-01-06T00:00:00Z',
  photofile:   'animalphotos/public/test-42.jpg',
  label:       'Test fish',
  dateTaken:   '2025-01-05',
  latitude:    10.5,
  longitude:   -20.25,
  userid:      'test-user-id',
  username:    null,
  newusername: 'Test Diver',
};

const values: Form = {
  seaCreature: 'Test fish',
  latitude:    10.5,
  longitude:   -20.25,
  date:        'January 5, 2025',
};

const validatePhoto = vi.fn<(id: number | undefined, formData: Form) => void>();
const rejectPhoto = vi.fn<(id: number | undefined) => void>();
const diveSiteHeader = vi.fn<(id: number | undefined, formData: Form) => void>();

const renderForm = (record: SeaLifePhoto | null = photoRecord) =>
  render(
    <SeaLifePhotoEvalView
      values={values}
      photoRecord={record}
      validatePhoto={validatePhoto}
      rejectPhoto={rejectPhoto}
      diveSiteHeader={diveSiteHeader}
    />,
  );

const button = (name: string) => screen.getByRole('button', { name });
const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const type = (label: string, text: string) => fireEvent.change(field(label), { target: { value: text } });
// TextInput puts the error mark on the element around the input.
const hasErrorMark = (label: string) => field(label).parentElement?.className.includes('ssrc-text-input--error');

/** Presses Approve, waits for the error mark on the field, then makes sure that no action started. */
const expectApproveStopped = async (label: string) => {
  pressSubmitButton(button('Approve'));

  await waitFor(() => expect(hasErrorMark(label)).toBe(true));
  expect(validatePhoto).not.toHaveBeenCalled();
};

beforeEach(() => {
  validatePhoto.mockReset();
  rejectPhoto.mockReset();
  diveSiteHeader.mockReset();
  // The form writes the rule errors to the console. The tests keep the output clean.
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SeaLifePhotoEvalView', () => {
  it('shows nothing when no photo is selected', () => {
    const { container } = renderForm(null);

    expect(container.innerHTML).toBe('');
  });

  it('shows the values of the photo and its contributor', () => {
    renderForm();

    expect(field('Sea life name').value).toBe('Test fish');
    expect(field('Date:').value).toBe('January 5, 2025');
    expect(field('Lat:').value).toBe('10.5');
    expect(field('Lng:').value).toBe('-20.25');
    expect(screen.getByText('Test Diver')).toBeTruthy();
  });

  describe('the three buttons', () => {
    it('Approve gives the id of the photo and the form values to validatePhoto only', async () => {
      renderForm();

      pressSubmitButton(button('Approve'));

      await waitFor(() => expect(validatePhoto).toHaveBeenCalledTimes(1));
      expect(validatePhoto).toHaveBeenCalledWith(42, values);
      expect(rejectPhoto).not.toHaveBeenCalled();
      expect(diveSiteHeader).not.toHaveBeenCalled();
    });

    it('Approve gives the name that the user typed', async () => {
      renderForm();
      type('Sea life name', 'Other fish');

      pressSubmitButton(button('Approve'));

      await waitFor(() => expect(validatePhoto).toHaveBeenCalledTimes(1));
      expect(validatePhoto).toHaveBeenCalledWith(42, { ...values, seaCreature: 'Other fish' });
    });

    it('Reject gives the id of the photo to rejectPhoto only', async () => {
      renderForm();

      pressSubmitButton(button('Reject'));

      await waitFor(() => expect(rejectPhoto).toHaveBeenCalledTimes(1));
      expect(rejectPhoto).toHaveBeenCalledWith(42);
      expect(validatePhoto).not.toHaveBeenCalled();
      expect(diveSiteHeader).not.toHaveBeenCalled();
    });

    it('Dive Site Header gives the id of the photo and the form values to diveSiteHeader only', async () => {
      renderForm();

      pressSubmitButton(button('Dive Site Header'));

      await waitFor(() => expect(diveSiteHeader).toHaveBeenCalledTimes(1));
      expect(diveSiteHeader).toHaveBeenCalledWith(42, values);
      expect(validatePhoto).not.toHaveBeenCalled();
      expect(rejectPhoto).not.toHaveBeenCalled();
    });

    it('a second button uses its own action, not the action of the first button', async () => {
      renderForm();

      pressSubmitButton(button('Approve'));
      await waitFor(() => expect(validatePhoto).toHaveBeenCalledTimes(1));
      pressSubmitButton(button('Reject'));
      await waitFor(() => expect(rejectPhoto).toHaveBeenCalledTimes(1));

      expect(validatePhoto).toHaveBeenCalledTimes(1);
    });
  });

  describe('the rules of the fields', () => {
    it('shows no error mark before the first submit', () => {
      renderForm();

      expect(hasErrorMark('Sea life name')).toBe(false);
      expect(hasErrorMark('Lat:')).toBe(false);
      expect(hasErrorMark('Lng:')).toBe(false);
    });

    it('stops Approve when the sea life name is empty', async () => {
      renderForm();
      type('Sea life name', '');

      await expectApproveStopped('Sea life name');
    });

    it.each(['', '-180.1', '180.1', '181'])('stops Approve when the longitude is "%s"', async (text) => {
      renderForm();
      type('Lng:', text);

      await expectApproveStopped('Lng:');
      expect(hasErrorMark('Lat:')).toBe(false);
    });

    it.each(['', '-180.1', '180.1'])('stops Approve when the latitude is "%s"', async (text) => {
      renderForm();
      type('Lat:', text);

      await expectApproveStopped('Lat:');
      expect(hasErrorMark('Lng:')).toBe(false);
    });

    it.each(['-180', '0', '180'])('lets Approve continue when the longitude is "%s"', async (text) => {
      renderForm();
      type('Lng:', text);

      pressSubmitButton(button('Approve'));

      await waitFor(() => expect(validatePhoto).toHaveBeenCalledTimes(1));
      expect(validatePhoto).toHaveBeenCalledWith(42, { ...values, longitude: text });
    });

    it('removes the error mark and lets Approve continue after the user corrects the value', async () => {
      renderForm();
      type('Lng:', '200');
      await expectApproveStopped('Lng:');

      type('Lng:', '20');
      await waitFor(() => expect(hasErrorMark('Lng:')).toBe(false));
      pressSubmitButton(button('Approve'));

      await waitFor(() => expect(validatePhoto).toHaveBeenCalledTimes(1));
    });
  });
});
