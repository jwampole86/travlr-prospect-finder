import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import DualPathStrip from './DualPathStrip';

const reg = [{ status: 'Allowed', count: 60 }, { status: 'Restricted', count: 30 }, { status: 'Prohibited', count: 10 }];

describe('DualPathStrip', () => {
  it('shows counts, shares, filter links and the awaiting-review note', () => {
    const html = renderToStaticMarkup(
      <DualPathStrip loading={false} regulationBreakdown={reg} counts={{ byPath: { sell_earn: 6, sell_only: 4 }, awaitingReview: 3 }} />
    );
    expect(html).toContain('Sell + Earn');
    expect(html).toContain('60%');
    expect(html).toContain('href="/lead-management?dualPath=sell_earn"');
    expect(html).toContain('3 analyses awaiting review');
    expect(html).toContain('href="/lead-management?regulation=Allowed"');
    expect(html).toContain('Not eligible');
  });

  it('explains the empty state instead of showing percentages', () => {
    const html = renderToStaticMarkup(<DualPathStrip loading={false} regulationBreakdown={[]} counts={{ byPath: {}, awaitingReview: 0 }} />);
    expect(html).toContain('No paths confirmed yet');
    expect(html).not.toContain('%');
  });
});
