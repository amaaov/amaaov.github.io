function readings(m){
  const panel=$('readings')
  panel.hidden=!m.valid || m.s.includes('1') || !holds()
  if(panel.hidden)return
  const [low,high]=[49,51].map(d=>grip(m.s,d).byCount)
  const {anchors}=recover(low,high)
  const [left,middle,right]=anchors
  const twos=(left[1]+2*(left[2]||0))/2
  const zeros=m.n-(right[1]+2*(right[2]||0))/2
  const rows=[low.map(t=>t/100),high.map(t=>t/100),...anchors]
  const labels=['0.49','0.51','0','0.50','1']
  $('readout').innerHTML=`
    <div><h3>Two readings of ${m.s}</h3>
      <p>Count the beats spent with each number of props held. The first two rows come from the flight intervals. The last three follow from those two rows alone.</p>
      <div class="table"><table><thead><tr><th>Dwell ratio</th><th>0 held</th><th>1 held</th><th>2 held</th></tr></thead>
      <tbody>${rows.map((r,i)=>`<tr><th>${labels[i]}</th><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]||0}</td></tr>`).join('')}</tbody></table></div>
    </div>
    <div><h3>What the counts reveal</h3>
      <p>Twos · ${twos} &nbsp; Zeros · ${zeros}<br>
      Cyclic pairs &nbsp; 22 × ${left[2]||0} &nbsp; 20 × ${twos-(middle[2]||0)} &nbsp; 00 × ${right[0]}</p>
      <p>Multiply either reading by 50. Divide by 49. The whole quotient gives the middle row at 0.50, and the remainder gives the nearer endpoint. Between these three settings, interpolate each column linearly.</p>
      <p>Try two scores with identical time totals. At 0.40, watch where the two flashes begin.</p>
      <div class="actions"><button class="btn" data-study="2292999">2292999</button><button class="btn" data-study="2299299">2299299</button></div>
    </div>`
}
