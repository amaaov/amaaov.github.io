// One entry per rhythm, independent of starting hand and phase. The labels
// describe throws only. Arm paths such as Mills Mess need separate notation.
export const siteswaps = [
  [1, '1', 'Quick transfers'],
  [1, '02', 'One held ball'],
  [1, '300', 'Single cascade throw'],
  [2, '2', 'One held in each hand'],
  [2, '330', 'Cascade exchange'],
  [2, '40', 'Two in one hand'],
  [2, '31', 'Two-ball shower'],
  [2, '501', 'High throw, pause and pass'],
  [2, '123', 'Rising ladder'],
  [2, '(4,4)(0,0)', 'Two up together'],
  [2, '(4,0)(0,4)', 'Alternating columns'],
  [3, '3', 'Cascade'],
  [3, '42', 'Two in one hand, one held'],
  [3, '423', 'Throw, hold and cross'],
  [3, '441', 'Two returns and a quick pass'],
  [3, '531', 'Descending throws'],
  [3, '51', 'Shower'],
  [3, '522', 'One up, two held'],
  [3, '504', 'High crossing with a rest'],
  [3, '4440', 'Fountain with a gap'],
  [3, '55500', 'Three-ball flash'],
  [3, '5511', 'Two high, two low'],
  [3, '45141', 'Returns around a five'],
  [3, '12345', 'Rising ladder'],
  [3, '60', 'Three in one hand'],
  [3, '(4,4)(4,0)', 'Two up, one up'],
  [3, '(4,4)(4x,0)*', 'Alternating centre throw'],
  [3, '(4,2x)*', 'Box'],
  [3, '(4x,2)*', 'Alternating cross and hold'],
  [3, '(4x,2x)', 'Synchronous shower'],
  [3, '[33]30', 'Crossing multiplex'],
  [3, '[44]040', 'Multiplex in one hand'],
  [4, '4', 'Fountain'],
  [4, '(4,4)', 'Synchronous fountain'],
  [4, '53', 'Half shower'],
  [4, '(4x,4x)', 'Synchronous crossings'],
  [4, '71', 'Shower'],
  [4, '534', 'Two crossings and a return'],
  [4, '53444', 'Tennis rhythm'],
  [4, '552', 'Two high and a hold'],
  [4, '633', 'High return and two crossings'],
  [4, '642', 'Descending returns and a hold'],
  [4, '5551', 'Three high and a pass'],
  [4, '55550', 'Five-ball cascade with a gap'],
  [4, '660', 'Two returns and a rest'],
  [4, '[33]33', 'Double cascade throw'],
  [4, '[43]23', 'Split multiplex and hold'],
  [4, '[43]14', 'Split multiplex and pass'],
  [5, '5', 'Five-ball cascade'],
  [5, '64', 'Alternating six and four'],
  [5, '(6x,4)*', 'High crossing with a return'],
  [5, '645', 'Two returns and a crossing'],
  [5, '744', 'High crossing and two returns'],
  [5, '753', 'Descending crossings'],
  [5, '97531', 'Five descending throws'],
  [5, '91', 'Shower'],
  [6, '6', 'Six-ball fountain'],
  [6, '(6,6)', 'Synchronous fountain'],
  [6, '75', 'Half shower'],
  [7, '7', 'Seven-ball cascade'],
]

// A one-shot picker keeps the editable input authoritative, including
// after a manual edit or a selection from the tool's existing examples.
export function offerSiteswaps(select, input, existing = []) {
  const russian = document.documentElement.lang === 'ru'
  let group, lastCount
  for (const [count, word, title] of siteswaps) {
    if (existing.includes(word)) continue
    if (count !== lastCount) {
      group = document.createElement('optgroup')
      group.label = russian ? 'Мячи · ' + count : count + (count === 1 ? ' ball' : ' balls')
      select.append(group)
      lastCount = count
    }
    group.append(new Option(russian ? word : word + ' · ' + title, word))
  }
  select.addEventListener('change', () => {
    if (!select.value) return
    input.value = select.value
    select.selectedIndex = 0
    input.dispatchEvent(new Event('input', {bubbles:true}))
  })
}
