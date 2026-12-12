const paths={
 camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 grid:'M3 3h18v18H3ZM9 3v18m6-18v18M3 9h18M3 15h18',
 save:'M4 15v5h16v-5M12 2v13m-5-5 5 5 5-5',
 link:'M9 15l6-6M8 10l-3 3a4 4 0 0 0 6 6l3-3m-4-8 3-3a4 4 0 0 1 6 6l-3 3',
 search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
 cube:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16',
 route:'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 6h9a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h9',
 walk:'M14 5a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2ZM6 13l1-4 5-2 4 5h3m-7-5-2 8 5 2 1 5m-6-7-2 5-4 2',
 tag:'M21 13l-8 8-10-10V3h8Zm-12-5a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 moon:'M21 14a9.5 9.5 0 0 1-11-11A9.4 9.4 0 1 0 21 14Z',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M3 15v6h6',expand:'M14 4h6v6M4 14v6h6M20 4l-6 6M4 20l6-6',
 home:'M3 10l9-8 9 8v10H3Zm6 10v-7h6v7',
 help:'M21.5 12a9.5 9.5 0 1 0-19 0 9.5 9.5 0 1 0 19 0ZM9 9a3 3 0 1 1 5 2.2c-1.2 1-2 1-2 2.8m0 3v.1',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',down:'M6 9l6 6 6-6',
 pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8Z',
 pin:'M12 22s7-7 7-13a7 7 0 0 0-14 0c0 6 7 13 7 13Zm2.5-13a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0',
 hall:'M2 9l10-6 10 6ZM3 20h18M6 12v5m4-5v5m4-5v5m4-5v5'
}
export const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
