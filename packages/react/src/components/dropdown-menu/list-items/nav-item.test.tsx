import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../../test-utils/testing-library';
import { NavItem } from './nav-item';

describe('NavItem', () => {
    it('displays screen-reader-only text when router link opens in a new tab (target="_blank")', () => {
        renderWithProviders(<NavItem value="test" href="test" target="_blank" />);

        expect(screen.getByTestId('screen-reader-text')).toBeInTheDocument();
    });

    it('displays screen-reader-only text when html link opens in a new tab (target="_blank")', () => {
        renderWithProviders(<NavItem value="test" isHtmlLink href="test" target="_blank" />);

        expect(screen.getByTestId('screen-reader-text')).toBeInTheDocument();
    });

    it('renders a string lozenge', () => {
        renderWithProviders(<NavItem value="test" href="test" label="Item" lozenge="New" />);

        expect(screen.getByText('New')).toBeInTheDocument();
    });

    it('renders a lozenge from props with its icon', () => {
        renderWithProviders(
            <NavItem value="test" href="test" label="Item" lozenge={{ label: 'Beta', icon: 'info' }} />,
        );

        expect(screen.getByText('Beta')).toBeInTheDocument();
        expect(screen.getByTestId('lozenge-icon')).toBeInTheDocument();
    });
});
