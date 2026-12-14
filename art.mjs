// Original printed artwork. Bake Japanese text once so all clients see the same signs.
export function paint() {
  const page = document.createElement('canvas');
  page.width = page.height = 2048;
  const c = page.getContext('2d'),
    tiles = {};
  const ink = '#182345',
    cream = '#fff6cf',
    coral = '#ff553e',
    tea = '#039d92',
    gold = '#ffbd39';
  let x = 2,
    y = 2,
    h = 0;
  function tile(name, w, d, draw) {
    if (x + w > 2046) {
      x = 2;
      y += h + 4;
      h = 0;
    }
    if (y + d > 2046) throw Error('Artwork does not fit: ' + name);
    tiles[name] = [x, y, w, d];
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.rect(0, 0, w, d);
    c.clip();
    draw(w, d);
    c.restore();
    x += w + 4;
    h = Math.max(d, h);
  }
  function rect(col, x, y, w, h, r = 0) {
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(col, x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = col;
    c.fill();
  }
  function text(s, col, x, y, size, w, weight = 900) {
    c.font = weight + ' ' + size + 'px Arial,"Noto Sans JP","Yu Gothic","Microsoft YaHei",sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.fillText(s, x, y, w);
  }
  function poly(col, ...p) {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  function star(x, y, r, col = gold) {
    poly(
      col,
      x,
      y - r,
      x + r * 0.25,
      y - r * 0.25,
      x + r,
      y,
      x + r * 0.25,
      y + r * 0.25,
      x,
      y + r,
      x - r * 0.25,
      y + r * 0.25,
      x - r,
      y,
      x - r * 0.25,
      y - r * 0.25,
    );
  }
  function cat(x, y, r) {
    c.save();
    c.translate(x, y);
    c.scale(r / 100, r / 100);
    dot(coral, 0, 0, 99);
    dot(gold, 0, -5, 86);
    dot(cream, 12, -23, 69);
    poly(ink, -64, 33, -58, -43, -24, -20, 20, -20, 55, -52, 65, 29);
    rect(ink, -66, -19, 132, 86, 41);
    for (const s of [-1, 1]) {
      dot(cream, s * 26, 15, 7);
      rect(coral, s * 41 - 8, 27, 16, 6, 3);
      for (let j = 0; j < 2; j++) rect(ink, s * 66 - 14, 25 + j * 12, 28, 4);
    }
    poly(cream, -6, 26, 6, 26, 0, 32);
    star(2, -49, 17, coral);
    c.restore();
  }
  tile('logo', 1280, 224, (w, h) => {
    rect(cream, 0, 0, w, h);
    cat(126, 112, 101);
    text('こよいマート', ink, 664, 95, 148, 815);
    rect(tea, 277, 181, 146, 7);
    rect(tea, 898, 181, 146, 7);
    text('K O Y O I    M A R T', ink, 661, 185, 34, 451);
    rect(coral, 1081, 24, 175, 176, 32);
    text('24', cream, 1168, 95, 120, 155);
    text('O P E N', cream, 1168, 166, 31, 142);
  });
  tile('blade', 320, 320, (w, h) => {
    rect(cream, 0, 0, w, h);
    cat(160, 110, 96);
    text('こよいマート', ink, 160, 241, 47, 300);
    rect(coral, 0, 275, w, 45);
    text('24 H  •  OPEN', cream, 160, 299, 34, 284);
  });
  tile('mini', 394, 100, (w, h) => {
    rect(cream, 0, 0, w, h);
    cat(52, 50, 43);
    text('こよいマート', ink, 244, 52, 49, 270);
  });
  const ads = [
    ['夜の珈琲', 'COFFEE', '#833337', '#ffbf5e', '¥120'],
    ['しおむすび', 'おいしい。', '#006e69', '#a3e580', '¥108'],
    ['夏みかん', '果汁 100%', '#f86732', '#ffe245', '新発売'],
    ['アイス', 'ソーダ味', '#1277b1', '#70edf3', '限定'],
    ['おでん', 'ほかほか', '#c92d35', '#ffb046', '¥98'],
    ['まんが', 'コヨイ', '#732359', '#ff7d8f', '週刊'],
    ['お弁当', 'つくりたて', '#d24730', '#fbc63b', '新作'],
    ['花火大会', '八月十五日', '#1b306d', '#639fc2', '夏祭り'],
  ];
  ads.forEach(([title, sub, a, b, badge], i) =>
    tile('ad' + i, 192, 280, (w, h) => {
      rect(a, 0, 0, w, h);
      dot(b, 97, 153, 108);
      for (let j = 0; j < 12; j++) {
        c.save();
        c.translate(94, 155);
        c.rotate((j * Math.PI) / 6);
        c.globalAlpha = 0.16;
        poly(cream, 0, 0, 123, -13, 123, 12);
        c.restore();
      }
      rect(a, 0, 0, w, 71);
      text(title, cream, 96, 32, 44, 179);
      text(sub, cream, 96, 60, 17, 162);
      dot(a, 97, 183, 62);
      if (i === 0) {
        dot(cream, 144, 145, 25);
        dot(a, 144, 145, 15);
        rect(cream, 48, 117, 85, 85, 21);
        rect(ink, 49, 133, 82, 41);
        cat(91, 154, 19);
        for (let j = 0; j < 3; j++) rect(cream, 65 + j * 21, 85 - (j % 2) * 10, 7, 22, 4);
      } else if (i === 1) {
        c.lineJoin = 'round';
        c.strokeStyle = cream;
        c.lineWidth = 29;
        poly(cream, 97, 110, 149, 185, 46, 185);
        c.stroke();
        rect(ink, 74, 148, 46, 54, 3);
      } else if (i === 2) {
        dot(coral, 91, 151, 59);
        dot(cream, 89, 146, 50);
        for (let j = 0; j < 8; j++) {
          c.save();
          c.translate(89, 146);
          c.rotate((j * Math.PI) / 4);
          poly('#ff9d21', 5, 0, 41, -16, 41, 16);
          c.restore();
        }
        poly(tea, 96, 100, 147, 75, 141, 95);
      } else if (i === 3) {
        c.save();
        c.translate(94, 147);
        c.rotate(0.4);
        rect(cream, -7, 0, 14, 73, 7);
        rect('#eaffff', -32, -65, 64, 105, 21);
        rect('#37c8ed', -23, -55, 46, 85, 16);
        c.restore();
      } else if (i === 4) {
        rect(ink, 26, 143, 137, 66, 33);
        rect(cream, 25, 136, 139, 17, 8);
        dot('#ffe685', 56, 126, 24);
        dot(cream, 97, 114, 27);
        poly('#f99b46', 120, 140, 156, 98, 160, 140);
      } else if (i === 5) {
        cat(94, 148, 66);
      } else if (i === 6) {
        rect(ink, 26, 109, 141, 89, 12);
        rect(cream, 35, 117, 61, 72, 7);
        dot(coral, 66, 155, 12);
        dot(tea, 117, 135, 17);
        dot(gold, 131, 167, 22);
      } else {
        for (let j = 0; j < 22; j++) {
          c.save();
          c.translate(99, 150);
          c.rotate(j * 2.4);
          dot(j % 2 ? gold : cream, 0, 15 + j * 2.6, 5);
          c.restore();
        }
      }
      rect(cream, 0, 224, w, 56);
      text(badge, a, 96, 254, 40, 160);
      star(27, 97, 13, cream);
      star(161, 200, 10, cream);
    }),
  );
  const tags = [
    ['ATM', cream, '#df3547'],
    ['たばこ　酒', ink, cream],
    ['ホットスナック', cream, coral],
    ['お弁当・おにぎり', ink, gold],
    ['お会計', cream, tea],
    ['K O Y O I   C A F É', cream, '#723344'],
    ['冷たいドリンク', cream, '#507fca'],
    ['いらっしゃいませ', cream, tea],
    ['自動ドア', cream, tea],
    ['あたたかい', cream, coral],
    ['つめた〜い', cream, '#16529e'],
    ['雑誌・新聞', ink, cream],
    ['一番町三丁目', cream, '#20499a'],
    ['資源ごみ', tea, cream],
    ['燃えるごみ', coral, cream],
    ['STAFF ONLY', cream, ink],
    ['月見坂', cream, tea],
    ['K O Y O I', cream, coral],
    ['お知らせ', ink, cream],
    ['駐輪場', cream, tea],
    ['止まれ', cream, '#ed433b'],
    ['銀行 ATM', cream, coral],
    ['消火栓', cream, '#dd2738'],
    ['P   お客様専用', cream, '#28529c'],
  ];
  tags.forEach(([s, a, b], i) =>
    tile('tag' + i, 256, 60, (w, h) => {
      rect(b, 0, 0, w, h);
      text(s, a, 128, 31, 43, 232);
    }),
  );
  tile('speed', 128, 128, () => {
    rect('#183559', 0, 0, 128, 128);
    dot('#ef3848', 64, 64, 64);
    dot(cream, 64, 64, 52);
    text('30', '#264479', 64, 68, 66, 78);
  });
  tile('arrow', 128, 128, () => {
    rect('#1349a2', 0, 0, 128, 128);
    poly(cream, 14, 51, 70, 51, 70, 23, 115, 64, 70, 105, 70, 77, 14, 77);
  });
  tile('fan', 256, 256, () => {
    rect('#23304b', 0, 0, 256, 256);
    for (let i = 0; i < 6; i++) {
      c.save();
      c.translate(128, 128);
      c.rotate((i * Math.PI) / 3);
      rect('#576888', 0, -29, 107, 46, 22);
      c.restore();
    }
    dot('#1e2b47', 128, 128, 24);
    for (let i = 26; i < 129; i += 9) {
      c.strokeStyle = '#8095ae';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(128, 128, i, 0, 7);
      c.stroke();
    }
    for (let i = 0; i < 8; i++) {
      c.save();
      c.translate(128, 128);
      c.rotate((i * Math.PI) / 4);
      rect('#8599ad', 0, -2, 128, 4);
      c.restore();
    }
  });
  tile('vent', 256, 128, () => {
    rect('#384862', 0, 0, 256, 128);
    for (let i = 0; i < 128; i += 9) rect('#879ab3', 0, i, 256, 4);
  });
  tile('drain', 256, 128, () => {
    rect('#485675', 0, 0, 256, 128);
    for (let i = 8; i < 246; i += 15) for (let j = 0; j < 2; j++) rect(ink, i, 9 + j * 58, 10, 51, 4);
  });
  tile('dots', 128, 128, () => {
    rect('#e4a536', 0, 0, 128, 128);
    for (let i = 16; i < 128; i += 32)
      for (let j = 16; j < 128; j += 32) {
        dot('#ae673b', i, j + 3, 9);
        dot('#ffcf52', i, j, 9);
      }
  });
  tile('mat', 320, 160, () => {
    rect('#194d5b', 0, 0, 320, 160);
    for (let i = 1; i < 160; i += 5) rect('#103648', 0, i, 320, 2);
    cat(160, 60, 45);
    text('K O Y O I   M A R T', '#fff3c5', 160, 127, 24, 289);
  });
  tile('manhole', 256, 256, () => {
    rect('#263550', 0, 0, 256, 256);
    for (let i = 0; i < 12; i++) {
      c.save();
      c.translate(128, 128);
      c.rotate((i * Math.PI) / 6);
      rect('#506480', -18, 57, 36, 49, 15);
      rect('#1e2c47', -4, 65, 8, 35);
      c.restore();
    }
    for (let i of [38, 48, 113, 122]) {
      c.strokeStyle = '#697fa0';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(128, 128, i, 0, 7);
      c.stroke();
    }
    star(128, 128, 33, '#697fa0');
  });
  return { tiles, data: page.toDataURL() };
}
