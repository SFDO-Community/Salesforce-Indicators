import { recipeToCsvRows } from 'c/recipeGenerator';

// A Bundle Item's DeveloperName and MasterLabel are both built from the bundle and item
// DeveloperNames, and Salesforce rejects either one over 40 characters on import.
function bundleItemRow(bundleDeveloperName, itemDeveloperName) {
    const recipe = {
        recipeType: 'bundle',
        bundle: { DeveloperName: bundleDeveloperName, MasterLabel: 'Bundle' },
        items: [{ DeveloperName: itemDeveloperName, MasterLabel: 'Item', extensions: [] }]
    };
    return recipeToCsvRows(recipe).bundleItems[0];
}

describe('recipeToCsvRows bundle item names', () => {
    it('keeps the combined label when it fits', () => {
        const row = bundleItemRow('Account_Health', 'Rating');

        expect(row.DeveloperName).toBe('Account_Health_Rating');
        expect(row.MasterLabel).toBe('Account_Health Rating');
    });

    it('limits the DeveloperName and the MasterLabel to 40 characters', () => {
        const row = bundleItemRow('Account_Health_Overview_Bundle', 'Annual_Revenue_Above_Target');

        expect(row.DeveloperName.length).toBeLessThanOrEqual(40);
        expect(row.MasterLabel.length).toBeLessThanOrEqual(40);
        expect(row.MasterLabel).toBe('Account_Health_Overview_Bundle Annual_Re');
    });

    it('does not leave a trailing space when the cut falls on the separator', () => {
        // 39 characters, then the separating space would be character 40.
        const row = bundleItemRow('A'.repeat(39), 'Rating');

        expect(row.MasterLabel).toBe('A'.repeat(39));
    });

    it('also limits the label when attaching an item-only recipe to an existing bundle', () => {
        const recipe = {
            recipeType: 'items',
            items: [{ DeveloperName: 'Annual_Revenue_Above_Target', MasterLabel: 'Item', extensions: [] }]
        };
        const row = recipeToCsvRows(recipe, { attachToBundleDeveloperName: 'Account_Health_Overview_Bundle' }).bundleItems[0];

        expect(row.MasterLabel.length).toBeLessThanOrEqual(40);
    });
});
