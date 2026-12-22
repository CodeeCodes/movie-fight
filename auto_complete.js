import { debounce, element, poster } from "./utils.js";

export const createAutoComplete = ({ root, label, search, onSelect }) => {
  const id = `${root.id}-search`;
  const input = element("input", {
    id,
    type: "search",
    autocomplete: "off",
    placeholder: "Search for a movie",
  });
  const list = element("ul", { className: "options", hidden: true });
  const picked = element("div", { className: "movie" });
  root.append(
    element("label", { htmlFor: id }, label),
    element("div", { className: "search" }, input, list),
    picked
  );

  const close = () => {
    list.hidden = true;
  };
  const showMessage = (text) => {
    list.replaceChildren(element("li", { className: "message" }, text));
    list.hidden = false;
  };

  let latest = 0;
  const run = debounce(async () => {
    const text = input.value.trim();
    const current = ++latest;
    if (!text) return close();
    try {
      const movies = await search(text);
      // A slow answer to an older search must not replace a newer one
      if (current !== latest) return;
      if (!movies.length) return showMessage("No movies found");
      list.replaceChildren(
        ...movies.map((movie) => {
          const button = element(
            "button",
            { type: "button" },
            poster(movie),
            element("span", {}, `${movie.Title} (${movie.Year})`)
          );
          button.onclick = () => {
            latest++;
            input.value = movie.Title;
            close();
            onSelect(movie, picked);
          };
          return element("li", {}, button);
        })
      );
      list.hidden = false;
    } catch (error) {
      console.error(error);
      if (current === latest) showMessage("Search isn't working right now");
    }
  });

  input.addEventListener("input", run);
  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) close();
  });
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
};
