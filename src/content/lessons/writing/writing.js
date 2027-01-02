;(function () {
    const controls = $('#scriptRanges')
    const consonants = range(controls, 'scriptC', 'Consonants', 1, 30, 1, 3, inventory)
    const vowels = range(controls, 'scriptV', 'Vowels', 1, 12, 1, 2, inventory)
    const clue = $('#wordClue')
    const record = $('#wordTrace')
    const dictionary = ['BAT', 'BET', 'BIT', 'BOT', 'BUT']
    const meanings = [null, 'BAT', 'BIT', 'BET']

    function inventory() {
        const c = Number(consonants.value)
        const v = Number(vowels.value)
        const difference = c * v - c - v
        let comparison = 'The inventories tie.'
        if (difference > 0) comparison = 'The syllabary needs ' + difference + ' more.'
        if (difference < 0) comparison = 'The alphabet needs ' + Math.abs(difference) + ' more.'
        $('#scriptResult').textContent = 'Alphabet: ' + c + ' + ' + v + ' = ' + (c + v) +
            ' signs. Syllabary: ' + c + ' × ' + v + ' = ' + c * v + ' signs. ' + comparison
    }

    function decode() {
        const meaning = meanings[clue.selectedIndex]
        const written = dictionary[record.selectedIndex - 1]
        const candidates = dictionary.filter(word => (!meaning || word === meaning) && (!written || word === written))
        let result = 'No match in this dictionary. Recheck the clue and the written vowel.'
        if (candidates.length === 1) result = 'Only ' + candidates[0] + ' fits both conditions in this dictionary.'
        if (candidates.length > 1) result = 'All five fit: ' + candidates.join(', ') + '. The record alone leaves the vowel open.'
        $('#wordResult').textContent = result
    }

    $('#scriptReset').onclick = () => {
        consonants.value = 3
        vowels.value = 2
        $('#scriptCValue').textContent = '3'
        $('#scriptVValue').textContent = '2'
        inventory()
    }
    clue.onchange = decode
    record.onchange = decode
    $('#wordReset').onclick = () => {
        clue.selectedIndex = 0
        record.selectedIndex = 0
        decode()
    }
    inventory()
    decode()
})()
