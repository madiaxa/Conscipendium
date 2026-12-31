;(function () {
  const roles = [
    'Ea-nāṣir receives the complaint. His name follows ana, “to.”',
    'Nanni supplies the words. His name comes after umma.',
    'Yes. The imperative tells the bearer to deliver Nanni’s message to Ea-nāṣir.'
  ]
  document.querySelectorAll('#akkRoles button').forEach((button, i) => {
    button.addEventListener('click', () => {
      document.getElementById('akkWho').textContent = roles[i]
    })
  })
  const noun = document.getElementById('akkNoun')
  const role = document.getElementById('akkCase')
  function inflect() {
    const i = role.selectedIndex
    const ending = ['um', 'am', 'im'][i]
    const label = ['nominative subject', 'accusative object', 'genitive after a preposition'][i]
    document.getElementById('akkForm').textContent =
      (i === 2 ? 'ana ' : '') + noun.value + ending + ' — ' + label + ' (−' + ending + ').'
  }
  noun.addEventListener('change', inflect)
  role.addEventListener('change', inflect)
  inflect()
})();
