/** Physics lab catalogue (names and texts live in i18n under lab.sims.<id>). */
export const SIMS = [
  { id: 'radiation', icon: 'sym_r_wifi_tethering', color: '#ffd166', stars: 3, tags: ['α β γ n', 'HVL', '1/r²', 'Sv'] },
  { id: 'linac', icon: 'sym_r_radiology', color: '#ff6b8a', stars: 5, tags: ['LINAC', 'MLC', 'PDD', 'Gy'] },
  { id: 'mammo', icon: 'sym_r_woman', color: '#ff9eb5', stars: 3, tags: ['kV', 'Mo/Rh/W', 'MGD', 'BI-RADS'] },
  { id: 'ct', icon: 'sym_r_donut_large', color: '#5ec8ff', stars: 3, tags: ['CT', 'FBP', 'HU'] },
  { id: 'mri', icon: 'sym_r_neurology', color: '#b48cff', stars: 3, tags: ['B₀', 'RF', 'T1', 'T2'] },
  { id: 'pet', icon: 'sym_r_blur_on', color: '#3fd9b8', stars: 3, tags: ['¹⁸F-FDG', '511 keV', 'LOR'] }
]

/** Total stars across all simulations. */
export const TOTAL_STARS = SIMS.reduce((n, s) => n + s.stars, 0)
