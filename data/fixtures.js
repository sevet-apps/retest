// Longfellow Action Plan. Transcribed by fixture, never joined by room number.
// [room, fixture ID, district page, June ID, June page, June ppb, October ID, October ppb, PBS sample, OnSite ID]
const crosswalk = [
  [9, 'LFES-028-CDF', 4, '371665', 1, '4', '389596', '23', 'WA-11001-2790-006DW', '01-177-06'],
  [16, 'LFES-041-CDF', 5, '371682', 2, '4', '389600', '16', 'WA-11001-2790-005DW', '01-177-05'],
  [5, 'LFES-024-CDF', 5, '371679', 2, '4', '389592', '11', 'WA-11001-2790-007DW', '01-177-07'],
  [23, 'LFES-049-CDF', 3, '371702', 1, '6', '389594', '19', 'WA-11001-2790-004DW', '01-177-04'],
  [6, 'LFES-026-CDF', 2, '371675', 1, '12', '389590', '3'],
  ['Lounge', 'LFES-002-DF', 2, '371669', 1, '12', '389588', '<1']
]

export const fixtures = crosswalk.map(([room,id,page,first,p,initial,second,after,third,lab]) => {
  const tests = [
    {date:'2024-06-05', sample:first, ppb:initial, doc:'june', page:p, stage:'Initial sample'},
    {date:'2024-10-09', sample:second, ppb:after, doc:'oct', page:3, stage:'After replacement'}
  ]
  if (third) tests.push({date:'2025-01-16', sample:third, ppb:'<1', raw:'<1.0', lab, doc:'jan', page:2, stage:'Retest'})
  return { id, room, name:room === 'Lounge' ? 'Staff lounge' : 'Room '+room, floor:room===23 ? 2 : 1,
    page, tests, finalStatus:'Returned to service', needsTask:!!third }
})

// Figure 1 PDF page 5. Coordinates in a 1775 x 1149 reference frame.
// Fulcrum Table 1, PDF pp. 9–10. No current asset equivalence inferred.
export const archive = [
  [7,'Hall 11–13',842,623,'1'], [9,11,874,619,'1'], [11,13,873,628,'2'],
  [12,16,812,794,'3'], [14,12,765,627,'2'], [16,10,765,618,'2'], [18,9,770,458,'4'],
  [20,6,712,474,'8'], [21,'Hall 4–5',716,354,'3'], [23,4,687,350,'2'], [24,'Hall 2–3',709,193,'2'],
  [25,22,324,199,'1'], [28,'Upper hall',375,461,'<1.0'], [29,'Main office',796,324,'1'],
  [35,'Cafeteria hall',1054,376,'<1.0'], [37,3,679,194,'1'], [39,2,688,101,'2'], [41,1,791,100,'2'],
  [43,21,431,190,'1'], [44,27,424,449,'<1.0']
].map(([n,room,x,y,ppb]) => {
  const suffix = String(n).padStart(2,'0')
  const id = (typeof room === 'number' ? 'CDF' : 'DF/WC')+'-P-'+suffix
  return {room, id, x, y, historic:true, floor:x<550 ? 2 : 1, name:typeof room==='number' ? 'Room '+room : room,
    tests:[{date:'2016-11-11', sample:'LON111016-'+id, ppb, stage:'Archive sample', doc:'archive', page:n<37 ? 9 : 10}]}
})

export const room9 = fixtures[0]
export const findFixture = id => [...fixtures,...archive].find(item => item.id === id)
export const candidates = fixtures.filter(f => f.needsTask).map(f => ({...f.tests[2], fixture:f.id})).sort((a,b) => a.sample.localeCompare(b.sample))
export const docs = {june:'WA DOH · June 2024',oct:'WA DOH · October 2024',jan:'PBS · January 2025',plan:'Longfellow Action Plan',archive:'Fulcrum · Winter 2016'}
