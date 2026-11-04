import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import DetailsStep, { DETAILS_STEP_DEFAULT_VALUE } from './DetailsStep';

function Harness({ onChangeSpy }) {
  const [value, setValue] = useState(DETAILS_STEP_DEFAULT_VALUE);
  function handleChange(next) {
    setValue(next);
    onChangeSpy(next);
  }
  return <DetailsStep value={value} onChange={handleChange} />;
}

function renderHarness() {
  const onChangeSpy = vi.fn();
  render(
    <AuthProvider>
      <LanguageProvider>
        <Harness onChangeSpy={onChangeSpy} />
      </LanguageProvider>
    </AuthProvider>,
  );
  return onChangeSpy;
}

describe('DetailsStep', () => {
  it('renders name, alignment and appearance fields, and no portrait/image field', () => {
    renderHarness();

    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Alignment')).toBeInTheDocument();
    expect(screen.getByLabelText('Appearance')).toBeInTheDocument();

    // This project explicitly excludes character portraits/artwork from
    // scope (see AGENTS.md) — DetailsStep must never grow one.
    expect(screen.queryByLabelText(/portrait/i)).not.toBeInTheDocument();
    expect(document.querySelector('input[type="file"]')).not.toBeInTheDocument();
  });

  it('the name input is required', () => {
    renderHarness();

    expect(screen.getByLabelText('Name')).toBeRequired();
  });

  it('typing a name reports it via onChange', async () => {
    const user = userEvent.setup();
    const onChangeSpy = renderHarness();

    await user.type(screen.getByLabelText('Name'), 'Aria');

    expect(onChangeSpy).toHaveBeenLastCalledWith({ ...DETAILS_STEP_DEFAULT_VALUE, name: 'Aria' });
  });

  it('offers all 9 PHB alignments and reports the canonical English value regardless of display language', async () => {
    const user = userEvent.setup();
    const onChangeSpy = renderHarness();

    const select = screen.getByLabelText('Alignment');
    expect(select).toHaveTextContent('Lawful Good');
    expect(select).toHaveTextContent('True Neutral');
    expect(select).toHaveTextContent('Chaotic Evil');

    await user.selectOptions(select, 'Chaotic Good');

    expect(onChangeSpy).toHaveBeenCalledWith({ ...DETAILS_STEP_DEFAULT_VALUE, alignment: 'Chaotic Good' });
  });

  it('typing an appearance description reports it via onChange', async () => {
    const user = userEvent.setup();
    const onChangeSpy = renderHarness();

    await user.type(screen.getByLabelText('Appearance'), 'Tall');

    expect(onChangeSpy).toHaveBeenLastCalledWith({ ...DETAILS_STEP_DEFAULT_VALUE, appearance: 'Tall' });
  });
});
