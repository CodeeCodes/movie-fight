import { getMovie, searchMovies } from "./api.js";
import { createAutoComplete } from "./auto_complete.js";
import { fight } from "./fight.js";
import { element, poster } from "./utils.js";

const corners = { left: null, right: null };
const latest = { left: 0, right: 0 };
const result = document.querySelector("#result");
const rounds = document.querySelector("#rounds");

const showMovie = (movie, target) =>
  target.replaceChildren(
    poster(movie),
    element("h2", {}, movie.Title),
    element("p", {}, `${movie.Year}, ${movie.Genre}`),
    element("p", {}, movie.Plot === "N/A" ? "" : movie.Plot)
  );

const showFight = () => {
  const { left, right } = corners;
  rounds.replaceChildren();
  result.textContent = "";
  if (!left || !right) return;

  const score = fight(left, right);
  result.textContent =
    score.left === score.right
      ? `It's a draw, ${score.left} to ${score.right}`
      : score.left > score.right
      ? `${left.Title} wins, ${score.left} to ${score.right}`
      : `${right.Title} wins, ${score.right} to ${score.left}`;

  rounds.append(
    ...score.rounds.map((round) =>
      element(
        "div",
        { className: "round" },
        element("strong", { className: round.winner === "left" ? "won" : "" }, round.left),
        element("span", {}, round.name),
        element("strong", { className: round.winner === "right" ? "won" : "" }, round.right)
      )
    )
  );
};

for (const [side, label] of [["left", "First movie"], ["right", "Second movie"]]) {
  createAutoComplete({
    root: document.querySelector(`#${side}`),
    label,
    search: searchMovies,
    onSelect: async (choice, target) => {
      const current = ++latest[side];
      corners[side] = null;
      showFight();
      target.replaceChildren(element("p", {}, "Loading..."));
      try {
        const movie = await getMovie(choice.imdbID);
        if (current !== latest[side]) return;
        if (!movie) throw new Error("Movie not found");
        corners[side] = movie;
        showMovie(movie, target);
        showFight();
      } catch (error) {
        console.error(error);
        if (current === latest[side]) {
          target.replaceChildren(
            element("p", {}, "Couldn't load that movie. Please pick it again.")
          );
        }
      }
    },
  });
}
