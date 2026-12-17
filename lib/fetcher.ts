
export async function fetcher(url: string) {
  const response = await fetch(url);

  if (!response.ok) {
    const error = new Error("Failed to fetch data");

    throw error;
  }

  return response.json();
}
