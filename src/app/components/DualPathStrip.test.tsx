import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import DualPathStrip from './DualPathStrip';

const reg = [{ status: 'Allowed', count: 60 }, { status: 'Restricted', count: 30 }, { status: 'Prohibited', count: 10 }];

describe('DualPathStrip', () => {
  it('shows counts, shares, filter links and the awaiting-review note', () => {
    const html = renderToStaticMarkup(
      <DualPathStrip loading={false} regulationBreakdown={reg} counts={{ byPath: { sell_earn: 6, sell_only: 4 }, awaitingReview: 3, screened: { sell_only: 0, sell_earn: 0 } }} />
    );
    expect(html).toContain('Sell + Earn');
    expect(html).toContain('60%');
    expect(html).toContain('href="/lead-management?dualPath=sell_earn"');
    expect(html).toContain('3 analyses awaiting review');
    expect(html).toContain('href="/lead-management?regulation=Allowed"');
    expect(html).toContain('Not eligible');
  });

  it('explains the empty state instead of showing percentages', () => {
    const html = renderToStaticMarkup(<DualPathStrip loading={false} regulationBreakdown={[]} counts={{ byPath: {}, awaitingReview: 0, screened: { sell_only: 7925, sell_earn: 72656 } }} />);
    expect(html).toContain('Nothing is confirmed yet');
    expect(html).toContain('7,925 leads where short-term rental is not allowed');
    expect(html).toContain('72,656 where it is allowed');
    expect(html).toContain('not recommendations');
    // The headline is confirmed + screened, with the two parts spelled out.
    expect(html).toMatch(/72,656<span[^>]*>\s*(<!-- -->)?\d+%/);
    expect(html).toContain('0 confirmed');
    expect(html).toContain('72,656 screened');
    expect(html).toContain('href="/lead-management?regulation=Allowed"');
    expect(html).toContain("Needs the owner&#x27;s timeline before it can be screened");
  });
});
