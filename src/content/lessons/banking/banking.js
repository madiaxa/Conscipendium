;(function () {
  const el = id => document.getElementById(id)
  function listen(inputs, update) {
    inputs.forEach(input => input.addEventListener('input', update))
    update()
  }
  const payments = Array.from(el('bnBatch').querySelectorAll('input'))
  function clearBatch() {
    const amounts = payments.map(input => {
      input.previousElementSibling.textContent = input.value
      return Number(input.value)
    })
    const net = amounts.map((x, i) => amounts[(i + 2) % 3] - x)
    const sum = xs => xs.reduce((a, b) => a + b, 0)
    const positions = ['Harbor', 'Orchard', 'Summit'].map((bank, i) =>
      bank + (net[i] === 0 ? ' breaks even' : net[i] > 0 ? ' receives ' + net[i] : ' pays ' + -net[i]))
    el('bnNet').textContent = positions.join('. ') + '. Gross ' + sum(amounts) +
      ', net funding ' + sum(net.filter(n => n > 0)) + '.'
  }
  listen(payments, clearBatch)
  el('bnReset').onclick = () => {
    payments.forEach(input => input.value = input.defaultValue)
    clearBatch()
  }
  const amount = el('bnCapture'), stage = el('bnPoint')
  listen([amount, stage], () => {
    const i = stage.selectedIndex
    const posted = 600 - (i === 1 || i === 2 ? Number(amount.value) : 0)
    const hold = i < 2 ? 80 : 0
    el('bnAmount').textContent = amount.value
    el('bnCard').textContent = 'Posted ' + posted + ', hold ' + hold +
      ', available ' + (posted - hold) + '.'
  })
  const quote = ['bnRate', 'bnSend', 'bnTake'].map(el)
  listen(quote, () => {
    const [rate, fee, deduction] = quote.map(input => {
      el(input.id + 'V').textContent = input.value
      return Number(input.value)
    })
    const received = (506 - fee) / rate - deduction
    el('bnFX').textContent = 'Converted ' + (506 - fee) + ' D. Recipient gets ' +
      received.toFixed(2) + ' F after deductions.'
  })
})();
