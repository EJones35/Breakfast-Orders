export default {
  async fetch(request) {
    return new Response(
      JSON.stringify({
        status: "online",
        message: `Breakfast Orders API is running.
          URL: ${request.url}`
      }),
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
};
