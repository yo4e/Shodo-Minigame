// Original practice paths from roblox/src/Models.luau. The playable area is a unit square.
function stroke(...numbers) {
  const points = [];
  for (let i = 0; i < numbers.length; i += 2) {
    points.push({ x: numbers[i], y: numbers[i + 1] });
  }
  return points;
}

export const models = [
  {
    name: "木", reading: "き",
    paths: [
      stroke(.20,.35, .37,.34, .58,.32, .80,.30),
      stroke(.50,.12, .51,.36, .50,.62, .49,.87),
      stroke(.49,.35, .42,.49, .33,.62, .22,.73, .13,.78),
      stroke(.52,.37, .60,.51, .71,.65, .87,.75)
    ]
  },
  {
    name: "山", reading: "やま",
    paths: [
      stroke(.50,.16, .51,.40, .50,.78),
      stroke(.20,.38, .19,.57, .20,.78, .44,.78, .69,.76, .80,.75),
      stroke(.80,.35, .81,.56, .80,.82)
    ]
  },
  {
    name: "川", reading: "かわ",
    paths: [
      stroke(.26,.17, .27,.35, .26,.53, .22,.70, .12,.84),
      stroke(.50,.20, .50,.40, .49,.60, .49,.76),
      stroke(.76,.15, .76,.37, .75,.62, .75,.86)
    ]
  }
];
