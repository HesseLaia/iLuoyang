type Artwork = {
  image: string;
  sheetWidth: number;
  sheetHeight: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

function row(image: string, sheetWidth: number, sheetHeight: number, x: number, y: number, width: number, height: number): Artwork {
  return { image, sheetWidth, sheetHeight, x, y, width, height };
}

export const brushArtwork: Record<string, Artwork> = {
  '龙门石窟': row('maps.png', 2172, 724, 53, 5, 708, 174),
  '洛阳古墓博物馆': row('maps.png', 2172, 724, 55, 194, 1162, 182),
  '白马寺': row('maps.png', 2172, 724, 63, 383, 530, 165),
  '老君山': row('maps.png', 2172, 724, 61, 551, 522, 162),
  '开始探索洛阳之旅': row('entrance.png', 2172, 724, 51, 5, 1156, 147),
  '一眼千年': row('entrance.png', 2172, 724, 55, 152, 560, 138),
  '壁上人间': row('entrance.png', 2172, 724, 45, 290, 562, 130),
  '一寺相逢': row('entrance.png', 2172, 724, 57, 420, 584, 137),
  '云间问道': row('entrance.png', 2172, 724, 51, 557, 596, 153),
  '崖前 · 远观': row('scenes.png', 1774, 887, 59, 17, 758, 154),
  '主尊 · 近观': row('scenes.png', 1774, 887, 65, 190, 744, 165),
  '宋四郎墓 · 壁上生活': row('scenes.png', 1774, 887, 67, 355, 1298, 171),
  '国际佛殿区 · 三种建筑语言': row('scenes.png', 1774, 887, 65, 526, 1664, 178),
  '金顶道观群 · 山与殿': row('scenes.png', 1774, 887, 61, 704, 1314, 171),
};
