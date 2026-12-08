import { createElement } from 'lwc';
import Key from 'c/key';

jest.mock(
    '@salesforce/customPermission/Manage_Indicator_Key',
    () => ({ default: true }),
    { virtual: true }
);

const mockBundle = {
    CardTitle: 'Test Bundle',
    CardText: 'A bundle used for testing',
    CardIcon: 'standard:account',
    BundleDescription: 'A bundle used for testing',
    BundleId: 'm01000000000001AAA',
    IsActive: true,
    ObjectName: 'Account',
    Items: []
};

describe('c-key', () => {
    afterEach(() => {
        // The jsdom instance is shared across test cases in a single file so reset the DOM
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders without errors given a bundle', () => {
        // Arrange
        const element = createElement('c-key', {
            is: Key
        });
        element.bundle = mockBundle;

        // Act
        document.body.appendChild(element);

        // Assert
        expect(element.shadowRoot.textContent).toContain(mockBundle.CardTitle);
    });

    it('navigates to the CMDT Setup page via a clicked anchor instead of window.open', () => {
        // Arrange
        const windowOpenSpy = jest.spyOn(window, 'open').mockImplementation(() => {});
        const element = createElement('c-key', {
            is: Key
        });
        element.bundle = mockBundle;
        document.body.appendChild(element);

        const link = element.shadowRoot.querySelector('a');
        const clickSpy = jest.spyOn(link, 'click').mockImplementation(() => {});
        const editBundleButton = element.shadowRoot.querySelector('lightning-button');

        // Act
        editBundleButton.dispatchEvent(new CustomEvent('click'));

        // Assert
        expect(windowOpenSpy).not.toHaveBeenCalled();
        expect(link.href).toContain('/lightning/setup/CustomMetadata/page?address=%2F' + mockBundle.BundleId);
        expect(clickSpy).toHaveBeenCalled();

        windowOpenSpy.mockRestore();
    });

    // Each colour turns on only its own SLDS hook: a hook pointed at an unset colour replaces the icon's own colour
    // (hiding the icon when neither is set, or turning the other side white or black when only one is set).
    const renderKey = async (colors) => {
        const element = createElement('c-key', { is: Key });
        element.bundle = { ...mockBundle, ...colors };
        document.body.appendChild(element);
        await Promise.resolve();
        return element;
    };
    const titleIcon = (element) => element.shadowRoot.querySelector('h3 lightning-icon');
    const colorClasses = (element) => ['iconBackground', 'iconForeground'].filter((c) => titleIcon(element).classList.contains(c));

    it.each([
        ['both colours', { CardIconBackground: '#111111', CardIconForeground: '#eeeeee' }, ['iconBackground', 'iconForeground']],
        ['only a background', { CardIconBackground: '#111111' }, ['iconBackground']],
        ['only a foreground', { CardIconForeground: '#eeeeee' }, ['iconForeground']],
        ['no colours', {}, []]
    ])('turns on only the configured colour hooks for the card icon with %s', async (_label, colors, expected) => {
        const element = await renderKey(colors);

        expect(colorClasses(element)).toEqual(expected);
    });

    it('drops and restores the colour hooks as a refreshed bundle loses and regains its colours', async () => {
        const colors = { CardIconBackground: '#111111', CardIconForeground: '#eeeeee' };
        const element = await renderKey(colors);

        element.bundle = { ...mockBundle };
        await Promise.resolve();
        expect(colorClasses(element)).toEqual([]);

        element.bundle = { ...mockBundle, ...colors };
        await Promise.resolve();
        expect(colorClasses(element)).toEqual(['iconBackground', 'iconForeground']);
        expect(titleIcon(element).style.getPropertyValue('--backgroundColor')).toBe('#111111');
    });
});
