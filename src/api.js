
const API_URL = 'https://www.omdbapi.com/';
const API_KEY = import.meta.env.VITE_OMDB_API_KEY?.trim();

export async function omdb(params, signal) {
  if (!API_KEY || API_KEY === 'your_actual_api_key') {
    throw new Error('OMDb API key missing. Add your API key in the .env file.');
  }

  const query = new URLSearchParams({
    apikey: API_KEY,
    ...params
  });

  let response;

  try {
    response = await fetch(`${API_URL}?${query}`, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Network error. Please check your internet connection.');
  }

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  const data = await response.json();

  if (data.Response === 'False') {
    throw new Error(data.Error || 'No movies found.');
  }

  return data;
}
