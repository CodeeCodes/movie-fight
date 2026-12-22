const number = (text) => {
  const value = parseFloat(String(text ?? "").replace(/[^0-9.]/g, ""));
  return Number.isNaN(value) ? null : value;
};

const awards = (movie) => {
  const wins = /(\d+) wins?/i.exec(movie.Awards);
  const oscars = /won (\d+) oscars?/i.exec(movie.Awards);
  if (!wins && !oscars) return null;
  return Number(wins?.[1] || 0) + Number(oscars?.[1] || 0);
};

const rotten = (movie) =>
  movie.Ratings?.find((rating) => rating.Source === "Rotten Tomatoes")?.Value;

const ROUNDS = [
  { name: "IMDb rating", show: (m) => m.imdbRating, value: (m) => number(m.imdbRating) },
  { name: "Rotten Tomatoes", show: rotten, value: (m) => number(rotten(m)) },
  { name: "Metascore", show: (m) => m.Metascore, value: (m) => number(m.Metascore) },
  { name: "Box office", show: (m) => m.BoxOffice, value: (m) => number(m.BoxOffice) },
  { name: "Awards won", show: awards, value: awards },
  { name: "IMDb votes", show: (m) => m.imdbVotes, value: (m) => number(m.imdbVotes) },
];

export const fight = (left, right) => {
  const rounds = ROUNDS.map(({ name, show, value }) => {
    const [a, b] = [value(left), value(right)];
    // A round only counts when both movies have a number for it
    const winner = a === null || b === null || a === b ? null : a > b ? "left" : "right";
    const text = (movie) => (value(movie) === null ? "Unknown" : String(show(movie)));
    return { name, left: text(left), right: text(right), winner };
  });
  const won = (side) => rounds.filter((round) => round.winner === side).length;
  return { rounds, left: won("left"), right: won("right") };
};
