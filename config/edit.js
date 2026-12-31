(function (root) {
'use strict';

// Reference times are the authored animation clock. The second column is the show clock.
// Anchors around each cut keep the following chapter and its events in sync.
const anchors = [
  [0, 0], [40, 40], [45, 45], [48, 46.3], [50, 50],
  [51.85, 52.85], [54, 54], [56.4, 56.4], [60, 61.2], [68, 68],
  [74.1, 74.1], [75, 75], [80, 81.6], [84, 84],
  [86.1, 86.1], [89, 88.4], [96, 96], [153, 153],
  [158, 157.5], [162, 162], [165, 164.5], [169, 169],
  [171.85, 172.65], [175, 175.5], [187, 187], [192, 192],
  [198, 197.5], [204, 204], [212, 212], [219, 220], [226, 226],
  [231, 231], [238, 238], [246, 247], [252, 252], [300, 300],
];

function segment(time, axis) {
  const index = anchors.findIndex(point => point[axis] > time);
  const end = index < 0 ? anchors.length - 1 : Math.max(1, index);
  return [anchors[end - 1], anchors[end]];
}

function convert(time, from) {
  const [a, b] = segment(time, from), to = 1 - from;
  return a[to] + (time - a[from]) * (b[to] - a[to]) / (b[from] - a[from]);
}

const toShow = time => convert(time, 0);
const toSource = time => convert(time, 1);
const sourceRate = time => {
  const [a, b] = segment(time, 0);
  return (b[0] - a[0]) / (b[1] - a[1]);
};
const opening = Object.freeze({ pull: [10, 10.68], settle: 10.87,
  pair: [13.12, 13.58], push: [23.8, 24.6], morph: [24.6, 25.08],
  pullBack: [28.98, 29.74],
  // Align each pair of eyes across the photo, close-up art and animation cells.
  portraitMatch: {
    sheet: 'assets/v7/portrait/pair-hd.png',
    closeScale: 1.27,
    hoverNudge: 23,
    kdi: { photoEye: [768, 280], spriteEye: [206, 107], artEye: [508, 194],
      crop: [272, 0, 332, 979], artScale: 3.18 },
    kdc: { photoEye: [1176, 306], spriteEye: [177, 105], artEye: [1109, 186],
      crop: [1014, 0, 370, 979], artScale: 3.18 },
  },
});
// Flight cues use the authored animation clock.
const openingFlight = Object.freeze({ windup: 39.49, hit: 39.76, descent: 39.88,
  landing: 40.43, standing: 40.63 });

const readingTime = { F07: [36.14, 39.96], F09: [45.35, 48.03], F28: [153.28, 157.44],
  F31: [164.79, 168.94], F42: [239.44, 244.45], F48: [288.45, 291.85] };
const captionWindow = shot => readingTime[shot.id] || [toShow(shot.voiceStart), toShow(shot.voiceEnd)];

function presentationShots(shots) {
  return shots.map(shot => {
    const [captionStart, captionEnd] = shot.subtitle ? captionWindow(shot) : [null, null];
    return { ...shot, start: toShow(shot.start), end: toShow(shot.end), captionStart, captionEnd,
      ...(shot.conversation && { conversation: shot.conversation.map(line => ({ ...line,
        start: toShow(line.start), end: toShow(line.end) })) }),
    };
  });
}

root.YEPEdit = { toShow, toSource, sourceRate, opening, openingFlight, captionWindow, presentationShots };
})(globalThis);
