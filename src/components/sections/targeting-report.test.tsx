import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import copy from '@/locales/resources/targeting.json';
import TargetingReport, { evaluateCampaign } from './targeting-report';

describe('Advertising report', () => {
  it('distinguishes missing spend, zero cost and a zero denominator', () => {
    expect(evaluateCampaign(['', '10', '5', '0'])).toEqual([null, null, null, 0]);
    expect(evaluateCampaign(['0', '10', '5', '0'])).toEqual([0, 0, null, 0]);
    expect(evaluateCampaign(['100,50', '10', '5', '2'])).toEqual([10.05, 20.1, 50.25, 0.2]);
    expect(evaluateCampaign(['10', '0', '0', '0'])).toEqual([null, null, null, null]);
    expect(evaluateCampaign(['1', '2', '', '4'])).toBeNull();
    expect(evaluateCampaign(['-1', '', '', ''])).toBeNull();
    expect(evaluateCampaign(['1', '2.5', '1', '0'])).toBeNull();
  });

  it.each(locales)('keeps the historical example separate from user inputs in %s', lang => {
    const { container } = render(<TargetingReport lang={lang} />);
    const inputs = screen.getAllByRole('textbox');
    expect(inputs).toHaveLength(4);
    expect(container.querySelector('form')).toBeNull();
    expect(screen.getByText('+44%')).toBeInTheDocument();
    expect(screen.getByText('−14%')).toBeInTheDocument();
    expect(screen.getAllByText('—')).toHaveLength(4);
    inputs.forEach((input, i) => fireEvent.change(input, { target: { value: ['100', '10', '5', '2'][i] } }));
    expect(screen.getByText('20 UZS')).toBeInTheDocument();
    fireEvent.change(inputs[2], { target: { value: '11' } });
    expect(screen.getByRole('alert')).toHaveTextContent(copy[lang].error);
    expect(screen.getAllByText('—')).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: copy[lang].reset }));
    inputs.forEach(input => expect(input).toHaveValue(''));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
