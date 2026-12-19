export default {
  async fetch(request) {
    return new Response(
      JSON.stringify({
        status: "online",
        message: `Breakfast Orders API is running. Code: ${Response}`
      }),
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
};
