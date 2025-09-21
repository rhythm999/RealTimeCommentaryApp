export const SAMPLE_EVENTS = [
  { type: 'BALL', payload: { runs: 0, commentary: 'Good length, defended back to the bowler.' } },
  { type: 'BALL', payload: { runs: 1, commentary: 'Pushed to mid-on for a quick single.' } },
  { type: 'BOUNDARY', payload: { runs: 4, commentary: 'Classic cover drive, races to the boundary!' } },
  { type: 'BALL', payload: { runs: 2, commentary: 'Drilled through the off-side for a couple.' } },
  { type: 'WICKET', payload: { playerOut: 'R. Sharma', dismissal: 'LBW', commentary: "Big appeal... and he's out!" } },
  { type: 'MATCH_STATUS', payload: { status: 'Innings Break', summary: 'Team A finishes on 175/7.' } },
  { type: 'FAN_CHEER', payload: { intensity: 'loud', commentary: 'Crowd goes wild after that shot!' } },
  { type: 'FAN_ALERT', payload: { intensity: 'loud', commentary: 'Crowd goes wild after that shot!' } },
  { type: 'FAN_CHEER', payload: { intensity: 'loud', commentary: 'Crowd goes wild after that shot!' } },
];

export const formatOvers=(score) => {
  return `${score?.overs}.${score?.ballsThisOver}`;
}