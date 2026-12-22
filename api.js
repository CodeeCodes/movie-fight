// A free OMDb key. It is visible to visitors, as it is in any browser app.
const API_KEY = "4e5e4294";

const request = async (params) => {
  const query = new URLSearchParams({ apikey: API_KEY, type: "movie", ...params });
  const response = await fetch(`https://www.omdbapi.com/?${query}`);
  const data = await response.json();
  if (data.Response === "True") return data;
  // OMDb reports "nothing found" as an error too
  if (/not found|too many results/i.test(data.Error)) return null;
  throw new Error(data.Error || `OMDb answered ${response.status}`);
};

export const searchMovies = async (text) =>
  (await request({ s: text }))?.Search || [];

export const getMovie = (id) => request({ i: id });
