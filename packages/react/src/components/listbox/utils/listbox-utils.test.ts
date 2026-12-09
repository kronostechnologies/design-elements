import { DropdownListOption } from '../../dropdown-list';
import { ListboxOption } from '../listbox';
import {
    disableNonSelectedOptions,
    findOptionsByValueInOrder,
    getDefaultOptions,
    getOptionByValueOrFirst,
    getOptionLabel,
    isOptionEnabled,
    isOptionSelected,
    optionsAreEqual,
    optionsAreEqualIgnoringCase,
} from './listbox-utils';

type ListOption = ListboxOption | DropdownListOption;

describe('Dropdown List utils', () => {
    describe('optionsAreEqual', () => {
        it('compares exact values rather than labels or object identity', () => {
            const option = { value: 'qc', label: 'Quebec' };
            const refreshedOption = { value: 'qc', label: 'Updated Quebec' };

            const result = optionsAreEqual(option, refreshedOption);

            expect(result).toBe(true);
        });

        it('treats values with different casing as different', () => {
            const option = { value: 'qc' };
            const differentOption = { value: 'QC' };

            const result = optionsAreEqual(option, differentOption);

            expect(result).toBe(false);
        });

        it('does not equate an empty value with a missing option', () => {
            const option = { value: '' };

            const result = optionsAreEqual(option, undefined);

            expect(result).toBe(false);
        });

        it('treats two empty values as equal', () => {
            const option = { value: '' };
            const otherOption = { value: '' };

            const result = optionsAreEqual(option, otherOption);

            expect(result).toBe(true);
        });
    });

    describe('optionsAreEqualIgnoringCase', () => {
        it('treats values with different casing as equal', () => {
            const option = { value: 'qc' };
            const otherOption = { value: 'QC' };

            const result = optionsAreEqualIgnoringCase(option, otherOption);

            expect(result).toBe(true);
        });

        it('should return true when options are equal', () => {
            const option1 = { value: '1', label: 'Option 1' };
            const option2 = { value: '1', label: 'Option 1' };

            const result: boolean = optionsAreEqualIgnoringCase(option1, option2);

            expect(result).toBe(true);
        });

        it('should return false when options values are not equal', () => {
            const option1 = { value: '1', label: 'Option 1' };
            const option2 = { value: '2', label: 'Option 2' };

            const result: boolean = optionsAreEqualIgnoringCase(option1, option2);

            expect(result).toBe(false);
        });
    });

    describe('isOptionEnabled', () => {
        it('should return false when option is disabled', () => {
            const option = { value: '1', label: 'Option 1', disabled: true };

            const result: boolean = isOptionEnabled(option);

            expect(result).toBe(false);
        });

        it('should return true when option is not disabled', () => {
            const option = { value: '1', label: 'Option 1', disabled: false };

            const result: boolean = isOptionEnabled(option);

            expect(result).toBe(true);
        });
    });

    describe('disableNonSelectedOptions', () => {
        it('should disable non-selected options', () => {
            const options = [
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
                { value: '3', label: 'Option 3' },
            ];
            const selectedOptions = [{ value: '1', label: 'Option 1' }];

            const result = disableNonSelectedOptions(options, selectedOptions);

            expect(result).toEqual([
                { value: '1', label: 'Option 1', disabled: false },
                { value: '2', label: 'Option 2', disabled: true },
                { value: '3', label: 'Option 3', disabled: true },
            ]);
        });

        it('should not enabled options that are already disabled', () => {
            const options = [
                { value: '1', label: 'Option 1', disabled: true },
                { value: '2', label: 'Option 2', disabled: true },
                { value: '3', label: 'Option 3' },
            ];
            const selectedOptions = [{ value: '1', label: 'Option 1' }];

            const result = disableNonSelectedOptions(options, selectedOptions);

            expect(result).toEqual([
                { value: '1', label: 'Option 1', disabled: true },
                { value: '2', label: 'Option 2', disabled: true },
                { value: '3', label: 'Option 3', disabled: true },
            ]);
        });

        it('should not disabled options when no options are selected', () => {
            const options = [
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
                { value: '3', label: 'Option 3' },
            ];

            const result = disableNonSelectedOptions(options, []);

            expect(result).toEqual([
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
                { value: '3', label: 'Option 3' },
            ]);
        });
    });

    describe('getDefaultOptions', () => {
        it('should return options matching the provided value when value is a string', () => {
            const options: ListOption[] = [
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
            ];

            const result = getDefaultOptions('1', options, false, true);

            expect(result).toEqual([{ value: '1', label: 'Option 1' }]);
        });

        it('should return options matching the provided value when value is an array of strings', () => {
            const options: ListOption[] = [
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
            ];

            const result = getDefaultOptions(['1', '2'], options, false, true);

            expect(result).toEqual([
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
            ]);
        });

        it('should return the first enabled option when value is undefined and multiselect is false', () => {
            const options: ListOption[] = [
                { value: '1', label: 'Option 1', disabled: true },
                { value: '2', label: 'Option 2', disabled: false },
            ];

            const result = getDefaultOptions(undefined, options, false, true);

            expect(result).toEqual([{ value: '2', label: 'Option 2', disabled: false }]);
        });

        it('should return an empty list when no enabled options exist and value is undefined', () => {
            const options: ListOption[] = [
                { value: '1', label: 'Option 1', disabled: true },
                { value: '2', label: 'Option 2', disabled: true },
            ];

            const result = getDefaultOptions(undefined, options, false, true);

            expect(result).toEqual([]);
        });

        it('should return undefined when value is undefined and multiselect is true', () => {
            const options: ListOption[] = [
                { value: '1', label: 'Option 1', disabled: false },
                { value: '2', label: 'Option 2', disabled: false },
            ];

            const result = getDefaultOptions(undefined, options, true, true);

            expect(result).toBeUndefined();
        });

        it('should return empty list when no matching options are found for the provided value', () => {
            const options: ListOption[] = [
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
            ];

            const result = getDefaultOptions('3', options, false, true);

            expect(result).toEqual([]);
        });
    });

    describe('findOptionsByValueInOrder', () => {
        const options: ListOption[] = [
            { value: '1', label: 'Option 1' },
            { value: '2', label: 'Option 2' },
            { value: '3', label: 'Option 3' },
        ];

        it('should return the matching options in the value order', () => {
            const result = findOptionsByValueInOrder(options, ['3', '1']);

            expect(result).toEqual([options[2], options[0]]);
        });

        it('should return the first matching option when values are duplicated in options', () => {
            const duplicatedOptions: ListOption[] = [
                { value: '1', label: 'Option 1' },
                { value: '1', label: 'Updated Option 1' },
            ];

            const result = findOptionsByValueInOrder(duplicatedOptions, ['1']);

            expect(result).toEqual([duplicatedOptions[0]]);
        });

        it('should ignore duplicated and unknown values', () => {
            const result = findOptionsByValueInOrder(options, ['2', 'unknown', '2']);

            expect(result).toEqual([options[1]]);
        });

        it('should support a single string value', () => {
            const result = findOptionsByValueInOrder(options, '2');

            expect(result).toEqual([options[1]]);
        });

        it('should return an empty array when value is undefined', () => {
            const result = findOptionsByValueInOrder(options, undefined);

            expect(result).toEqual([]);
        });
    });

    describe('getOptionByValueOrFirst', () => {
        it('should return the matching option when value exists', () => {
            const options: ListOption[] = [
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
            ];

            const result = getOptionByValueOrFirst(options, '2');

            expect(result).toEqual({ value: '2', label: 'Option 2' });
        });

        it('should return the first option when no match exists', () => {
            const options: ListOption[] = [
                { value: '1', label: 'Option 1' },
                { value: '2', label: 'Option 2' },
            ];

            const result = getOptionByValueOrFirst(options, '3');

            expect(result).toEqual({ value: '1', label: 'Option 1' });
        });
    });

    describe('getOptionLabel', () => {
        it('should return the label of the option', () => {
            const option: ListOption = { value: '1', label: 'Option 1' };

            const result = getOptionLabel(option);

            expect(result).toBe('Option 1');
        });
    });

    describe('isOptionSelected', () => {
        it('should return true when the option is selected', () => {
            const option: ListOption = { value: '1', label: 'Option 1' };
            const selectedOptions: ListOption[] = [{ value: '1', label: 'Option 1' }];

            const result = isOptionSelected(option, selectedOptions);

            expect(result).toBe(true);
        });

        it('should return false when the option is not selected', () => {
            const option: ListOption = { value: '1', label: 'Option 1' };
            const selectedOptions: ListOption[] = [{ value: '2', label: 'Option 2' }];

            const result = isOptionSelected(option, selectedOptions);

            expect(result).toBe(false);
        });

        it('should return false when selectedOptions is undefined', () => {
            const option: ListOption = { value: '1', label: 'Option 1' };

            const result = isOptionSelected(option, undefined);

            expect(result).toBe(false);
        });
    });
});
