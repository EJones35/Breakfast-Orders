export default {
  async fetch(request) {
    const url = new URL(request.url);
    return new Response(
      JSON.stringify({
        status: "online",
        message: `Breakfast Orders API is running. | URL: ${url} | Pathname: ${url.pathname} | Domain: ${url.hostname} | Query params: ${url.searchParams}`
      }),
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
};
