const d={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
 tasks:'M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 14l3 3 5-6',
 doc:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
 folder:'M2 7V5a1 1 0 0 1 1-1h6l2 3h10v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zM2 9h19',
 time:'M3 11a9 9 0 1 1 2 7M3 5v6h5M12 7v5l3 2',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.4 9a2.7 2.7 0 1 1 4.5 2c-1.6 1.2-1.9 1.7-1.9 2.6M12 16.7v.1',
 plus:'M12 5v14M5 12h14', minus:'M5 12h14', x:'M6 6l12 12M18 6 6 18',right:'M9 5l7 7-7 7', down:'M6 9l6 6 6-6',
 left:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 reset:'M4 10V4m0 6h6M4 10a8.5 8.5 0 1 1 .8 7',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0zM16 16l5 5',
 locate:'M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0M12 2v4m0 12v4M2 12h4m12 0h4M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
 pin:'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0zM14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
 drop:'M12 2C10 6 4.7 10 4.7 14.5a7.3 7.3 0 0 0 14.6 0C19.3 10 14 6 12 2zM8 14.5a4 4 0 0 0 3 3.8',
 copy:'M9 9h11v12H9zM15 5V3H4v12h1',
 download:'M4 15v5h16v-5M12 3v12l-5-5m5 5 5-5',upload:'M4 15v5h16v-5M12 15V3L7 8m5-5 5 5',
 external:'M7 17 18 6M8 6h10v10', check:'M4 12l5 5L20 6',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
 alert:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v6m0 3v.2',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 11v5m0-9v.3',
 list:'M4 6h.5m4.5 0h11M4 12h.5m4.5 0h11M4 18h.5m4.5 0h11',
 orbit:'M9 19C4 18 1 15 2 12s6-5 11-5c6 .2 10 3 9 6-.6 2-3 4-6 5M6 16l3 3-4 2M12 12V3',
 school:'M2 21h20M4 20V9l8-5 8 5v11m-10 0v-6h4v6M12 4V1h4M12 9v1M6.5 13v1m11-1v1',
 edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4'
}
export const icon=(name,size=18)=>`<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d[name]}"/></svg>`
export const logo=`<svg class="logo" viewBox="0 0 36 40" width="33" height="37" fill="none" aria-hidden="true"><path d="M17.9 1C13.5 7.7 2.4 16.3 2.4 24.3A15.6 15.6 0 0 0 33.6 24.3C33.6 16.3 22.6 7.7 17.9 1Z" fill="#1856F5"/><path d="M5 28C11.5 30 16.2 27.5 17 21Q16 31.7 7.2 33.7Z" fill="#2361fc"/><path d="M2.4 25.8C12 28.7 16 15 26.4 17.3q3.7.7 6.9 4.7c-10-4.9-14.4 9.3-25.8 7.8L2 28.5z" fill="#fff"/><path d="M2.8 22.4c8.9 1.6 13-9 23-8.1-9-5.8-20.1.9-23 8.1Z" fill="#4ab7ff"/></svg>`
