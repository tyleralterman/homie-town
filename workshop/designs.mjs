// Parts are [shape, colour, x, y, z, width, height, depth]. +Y points up.
const box = (...args) => ['box', ...args],
  oval = (...args) => ['oval', ...args]
const pink = '#e96b68',
  cream = '#ffedc1',
  gold = '#ffbe49',
  leaf = '#338566',
  wood = '#884b38',
  blue = '#438f99'
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).flat()
function daisy(x, y, z, r, col) {
  return [
    ...repeat(6, (i) => [
      oval(
        col,
        x + r * Math.cos((i * Math.PI) / 3),
        y + r * Math.sin((i * Math.PI) / 3),
        z,
        r * 1.41,
        r * 1.41,
        r * 0.82,
      ),
    ]),
    oval(gold, x, y, z + r * 0.42, r * 1.38, r * 1.38, r * 0.9),
  ]
}
export const designs = [
  { id: 'sunpin', slot: 'head', name: 'Sunflower clip', parts: daisy(-0.27, 0.23, 0.234, 0.096, cream) },
  {
    id: 'planter',
    slot: 'garden',
    name: 'Flower cart',
    parts: [
      box(wood, 0, 0.48, 0, 1.55, 0.4, 0.71),
      box(blue, 0, 0.67, 0, 1.64, 0.11, 0.79),
      ...repeat(2, (i) => [
        oval(wood, i - 0.5, 0.29, 0.39, 0.56, 0.56, 0.12),
        oval(gold, i - 0.5, 0.29, 0.47, 0.24, 0.24, 0.07),
      ]),
      ...repeat(4, (i) => [
        box(leaf, i * 0.37 - 0.55, 0.87, 0, 0.042, 0.61, 0.045),
        ...daisy(i * 0.37 - 0.55, 1.17 + 0.14 * Math.cos(i * 3), 0.05, 0.135, i % 2 ? pink : cream),
      ]),
    ],
  },
  {
    id: 'lanterns',
    slot: 'green',
    name: 'Lantern garden',
    parts: [
      ...repeat(2, (i) => {
        const x = i ? 3.52 : -3.52
        return [
          box(wood, x, 1.92, -1.7, 0.114, 3.84, 0.11),
          oval(gold, x, 3.9, -1.7, 0.21, 0.23, 0.21),
          box(wood, x, 1.02, -1.7, 0.16, 1.83, 0.16),
          oval(leaf, x, 0.58, -1.7, 1.52, 1.32, 1.21),
          oval('#75ab69', x * 0.84, 0.32, -1.55, 0.99, 0.85, 0.97),
          ...daisy(x, 0.83, -1.15, 0.18, pink),
          ...daisy(x * 0.81, 0.63, -1.13, 0.13, cream),
          ...repeat(4, (j) => [
            oval(
              j % 2 ? leaf : '#6b984f',
              x * (0.81 + j * 0.14),
              0.17,
              1.34 + j * 0.27,
              0.75,
              0.58,
              0.71,
            ),
            ...daisy(x * (0.81 + j * 0.14), 0.42, 1.57 + j * 0.27, 0.105, j % 2 ? gold : pink),
          ]),
        ]
      }),
      ...repeat(17, (i) => {
        const v = (i - 8) / 8,
          y = 3.16 + 0.58 * v * v
        return [
          box(wood, v * 3.52, y, -1.7, 0.448, 0.039, 0.044),
          ...(i % 2
            ? [
                box(wood, v * 3.52, y - 0.12, -1.7, 0.025, 0.23, 0.033),
                oval(i % 4 === 1 ? '#ffd37b' : '#ff9b70', v * 3.52, y - 0.34, -1.7, 0.32, 0.41, 0.32),
                box(gold, v * 3.52, y - 0.57, -1.7, 0.08, 0.15, 0.08),
              ]
            : []),
        ]
      }),
    ],
  },
  {
    id: 'bookshop',
    slot: 'green',
    name: 'Bookshop courtyard',
    parts: [
      ...repeat(2, (i) => {
        const x = i ? 3.36 : -3.36
        const palette = ['#dd774c', '#ffde81', '#399287', '#f8e8ba', '#6685b9', '#bc4754']
        return [
          box(wood, x, 1.42, -1.92, 2.17, 2.84, 0.51),
          box('#512f36', x, 1.49, -1.62, 1.96, 2.5, 0.1),
          ...repeat(4, (j) => {
            const y = 0.26 + j * 0.61
            return [
              box(wood, x, y, -1.53, 2.16, 0.09, 0.55),
              ...repeat(10, (k) => {
                const h = 0.27 + 0.042 * ((k * 3 + j + i) % 7)
                return [
                  box(palette[(3 * i + 5 * j + k) % 6], x + (k - 4.5) * 0.182, y + 0.05 + h / 2, -1.46, 0.16, h, 0.34),
                ]
              }),
            ]
          }),
          ...repeat(9, (k) => {
            const tint = k % 2 ? cream : blue
            const xp = x + (k - 4) * 0.267
            return [
              box(tint, xp, 2.88, -1.62, 0.268, 0.14, 1.26),
              oval(tint, xp, 2.78, -1.01, 0.27, 0.44, 0.13),
            ]
          }),
          box(wood, x, 0.42, 1.63, 0.13, 0.84, 0.13),
          oval(wood, x, 0.09, 1.63, 0.72, 0.15, 0.72),
          oval('#d99757', x, 0.86, 1.63, 1.34, 0.18, 1.34),
          box(pink, x - 0.18, 1, 1.7, 0.49, 0.1, 0.32),
          box(cream, x - 0.18, 1.08, 1.7, 0.45, 0.06, 0.35),
          oval(cream, x + 0.24, 1.09, 1.5, 0.32, 0.33, 0.32),
          oval('#61312d', x + 0.24, 1.19, 1.5, 0.27, 0.14, 0.27),
        ]
      }),
    ],
  },
]
