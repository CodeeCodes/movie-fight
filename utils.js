// Waits until the calls stop coming for a moment, then runs fn once
export const debounce = (fn, delay = 400) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

// Movie data goes in as text, never as HTML
export const element = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
};

export const poster = (movie) => {
  if (!movie.Poster || movie.Poster === "N/A") {
    return element("div", { className: "poster" }, "No poster");
  }
  const image = element("img", {
    className: "poster",
    src: movie.Poster,
    alt: "",
  });
  image.onerror = () =>
    image.replaceWith(element("div", { className: "poster" }, "No poster"));
  return image;
};
